import { v4 as uuidv4 } from 'uuid';
import { Booking, User, Skill, Session, Notification } from '../models/index.js';
import { CreateBookingInput } from '../shared/validation/index.js';
import { AppError } from '../middleware/error.middleware.js';
import { CreditCalculationService } from './credit-calculation.service.js';
import { LedgerService } from './ledger.service.js';
import { BookingStatus, SessionStatus, SettlementStatus } from '../shared/types/index.js';
import { withTransaction } from '../config/database.js';

export class BookingService {
  public static async createBooking(learnerId: string, input: CreateBookingInput) {
    // 1. Anti-abuse: Self-booking prevention
    if (learnerId === input.teacherId) {
      throw new AppError('You cannot book a session with yourself.', 400, 'SELF_BOOKING_PROHIBITED');
    }

    // 2. Verify teacher exists
    const teacher = await User.findById(input.teacherId);
    if (!teacher) {
      throw new AppError('Mentor does not exist.', 404, 'MENTOR_NOT_FOUND');
    }

    // 3. Verify skill exists
    const skill = await Skill.findById(input.skillId);
    if (!skill) {
      throw new AppError('Skill not found.', 404, 'SKILL_NOT_FOUND');
    }

    // 4. Calculate timing and credit requirements
    const scheduledStart = new Date(input.scheduledStartTime);
    if (isNaN(scheduledStart.getTime()) || scheduledStart.getTime() <= Date.now()) {
      throw new AppError('Booking start time must be a valid future date and time.', 400, 'INVALID_SCHEDULED_TIME');
    }

    const scheduledEnd = new Date(scheduledStart.getTime() + input.durationMinutes * 60 * 1000);
    const requiredCredits = CreditCalculationService.calculateRequiredCredits(input.durationMinutes);

    const bookingRef = `BK-${uuidv4().substring(0, 8).toUpperCase()}`;

    // 5. Execute atomic transaction
    return await withTransaction(async (session) => {
      // Check slot collision (overlapping booking with this teacher)
      const overlapQuery = Booking.findOne({
        teacherId: input.teacherId,
        status: { $in: [BookingStatus.CONFIRMED, BookingStatus.IN_PROGRESS] },
        scheduledStartTime: { $lt: scheduledEnd },
        scheduledEndTime: { $gt: scheduledStart },
      });
      if (session) overlapQuery.session(session);
      const overlap = await overlapQuery;

      if (overlap) {
        throw new AppError(
          'This mentor time slot is no longer available. Please select another slot.',
          409,
          'SLOT_ALREADY_BOOKED'
        );
      }

      // Create Booking first
      const [booking] = await Booking.create(
        [
          {
            bookingRef,
            learnerId,
            teacherId: input.teacherId,
            skillId: input.skillId,
            scheduledStartTime: scheduledStart,
            scheduledEndTime: scheduledEnd,
            durationMinutes: input.durationMinutes,
            requiredCredits,
            status: BookingStatus.CONFIRMED,
            notes: input.notes || null,
          },
        ],
        { session: session || undefined }
      );

      // Lock credits into escrow using the valid booking._id
      // If learner has insufficient credits, lockEscrow throws AppError and rolls back booking.create
      await LedgerService.lockEscrow(
        session,
        learnerId,
        booking._id,
        requiredCredits
      );

      // Create Session in SCHEDULED state
      const [sessionDoc] = await Session.create(
        [
          {
            bookingId: booking._id,
            status: SessionStatus.SCHEDULED,
            settlementStatus: SettlementStatus.PENDING,
          },
        ],
        { session: session || undefined }
      );

      // Fetch learner details for notification
      const learner = await User.findById(learnerId);

      // Create in-app notification for mentor
      await Notification.create(
        [
          {
            userId: input.teacherId,
            type: 'BOOKING_RECEIVED',
            title: 'New Session Booked! 📅',
            message: `${learner?.fullName || 'A learner'} booked a ${input.durationMinutes}-min session for ${skill.name}.`,
            link: `/sessions/${booking.id}`,
          },
        ],
        { session: session || undefined }
      );

      return {
        id: booking.id,
        bookingRef: booking.bookingRef,
        learnerId: booking.learnerId.toString(),
        teacherId: booking.teacherId.toString(),
        skillId: booking.skillId.toString(),
        skillName: skill.name,
        learner: {
          id: learner?.id,
          fullName: learner?.fullName,
          avatarUrl: learner?.avatarUrl,
          email: learner?.email,
        },
        teacher: {
          id: teacher.id,
          fullName: teacher.fullName,
          avatarUrl: teacher.avatarUrl,
          email: teacher.email,
        },
        skill: {
          id: skill.id,
          name: skill.name,
          categoryId: skill.categoryId.toString(),
        },
        scheduledStartTime: booking.scheduledStartTime.toISOString(),
        scheduledEndTime: booking.scheduledEndTime.toISOString(),
        durationMinutes: booking.durationMinutes,
        requiredCredits: booking.requiredCredits,
        status: booking.status,
        notes: booking.notes,
        createdAt: booking.createdAt.toISOString(),
        sessionId: sessionDoc.id,
      };
    });
  }

  public static async cancelBooking(userId: string, bookingId: string, reason = 'User requested cancellation') {
    return await withTransaction(async (session) => {
      const bookingQuery = Booking.findById(bookingId);
      if (session) bookingQuery.session(session);
      const booking = await bookingQuery;

      if (!booking) {
        throw new AppError('Booking not found.', 404);
      }

      const learnerIdStr = booking.learnerId.toString();
      const teacherIdStr = booking.teacherId.toString();

      if (learnerIdStr !== userId && teacherIdStr !== userId) {
        throw new AppError('You are not authorized to cancel this booking.', 403);
      }

      if (booking.status !== BookingStatus.CONFIRMED) {
        throw new AppError(`Cannot cancel a booking that is currently ${booking.status}.`, 400);
      }

      // Refund escrow to learner
      await LedgerService.cancelAndRefundEscrow(
        session,
        booking.learnerId,
        booking._id,
        booking.requiredCredits,
        reason
      );

      // Update booking and session
      booking.status = BookingStatus.CANCELLED;
      booking.cancelledReason = reason;
      await booking.save({ session });

      const sessionUpdateQuery = Session.updateOne(
        { bookingId: booking._id },
        { status: SessionStatus.ENDED }
      );
      if (session) sessionUpdateQuery.session(session);
      await sessionUpdateQuery;

      // Notify the other participant
      const targetUserId = userId === learnerIdStr ? teacherIdStr : learnerIdStr;
      await Notification.create(
        [
          {
            userId: targetUserId,
            type: 'BOOKING_CANCELLED',
            title: 'Session Cancelled 🚫',
            message: `A scheduled session was cancelled. Reason: ${reason}.`,
            link: '/sessions',
          },
        ],
        { session: session || undefined }
      );

      return booking;
    });
  }

  public static async getUserBookings(
    userId: string,
    filter?: 'upcoming' | 'active' | 'completed' | 'cancelled' | 'teacher' | 'learner'
  ) {
    let query: any = { $or: [{ teacherId: userId }, { learnerId: userId }] };

    if (filter === 'teacher') {
      query = { teacherId: userId };
    } else if (filter === 'learner') {
      query = { learnerId: userId };
    } else if (filter === 'upcoming') {
      query.status = BookingStatus.CONFIRMED;
      query.scheduledStartTime = { $gte: new Date() };
    } else if (filter === 'active') {
      query.status = BookingStatus.IN_PROGRESS;
    } else if (filter === 'completed') {
      query.status = BookingStatus.COMPLETED;
    } else if (filter === 'cancelled') {
      query.status = BookingStatus.CANCELLED;
    }

    const bookings = await Booking.find(query)
      .sort({ scheduledStartTime: -1 })
      .populate('teacher', 'id fullName email avatarUrl')
      .populate('learner', 'id fullName email avatarUrl')
      .populate('skill', 'id name categoryId');

    const bookingIds = bookings.map((b) => b._id);
    const sessions = await Session.find({ bookingId: { $in: bookingIds } });
    const sessionMap = new Map(sessions.map((s) => [s.bookingId.toString(), s.id]));

    return bookings.map((b) => {
      const json: any = b.toJSON();
      json.sessionId = sessionMap.get(b._id.toString()) || null;
      json.skillName = (b.skill as any)?.name;
      return json;
    });
  }

  public static async getBookingById(userId: string, bookingId: string) {
    const booking = await Booking.findById(bookingId)
      .populate('teacher', 'id fullName email avatarUrl')
      .populate('learner', 'id fullName email avatarUrl')
      .populate('skill', 'id name categoryId');

    if (!booking) {
      throw new AppError('Booking not found.', 404);
    }

    const learnerIdStr = booking.learnerId.toString();
    const teacherIdStr = booking.teacherId.toString();

    if (learnerIdStr !== userId && teacherIdStr !== userId) {
      const user = await User.findById(userId);
      if (user?.role !== 'ADMIN') {
        throw new AppError('Unauthorized to view this booking.', 403);
      }
    }

    const sessionDoc = await Session.findOne({ bookingId: booking._id });

    const json: any = booking.toJSON();
    json.sessionId = sessionDoc ? sessionDoc.id : null;
    json.session = sessionDoc ? sessionDoc.toJSON() : null;
    json.skillName = (booking.skill as any)?.name;
    return json;
  }
}
