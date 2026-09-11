import { Session, Booking, Notification } from '../models/index.js';
import { AppError } from '../middleware/error.middleware.js';
import { CreditCalculationService } from './credit-calculation.service.js';
import { LedgerService } from './ledger.service.js';
import { PresenceService } from './presence.service.js';
import { BookingStatus, SessionStatus, SettlementStatus } from '../shared/types/index.js';
import { withTransaction } from '../config/database.js';

export class SessionService {
  /**
   * Starts a scheduled session when a participant joins room.
   */
  public static async startSession(userId: string, sessionId: string) {
    const session = await Session.findById(sessionId).populate('booking');

    if (!session) {
      throw new AppError('Session not found.', 404);
    }

    const booking: any = session.booking;
    const learnerIdStr = booking.learnerId.toString();
    const teacherIdStr = booking.teacherId.toString();

    if (learnerIdStr !== userId && teacherIdStr !== userId) {
      throw new AppError('Unauthorized: Not a participant in this session.', 403);
    }

    if (session.status === SessionStatus.SCHEDULED) {
      await withTransaction(async (dbSession) => {
        session.status = SessionStatus.ACTIVE;
        session.actualStartTime = new Date();
        await session.save({ session: dbSession });

        const bookingUpdate = Booking.updateOne(
          { _id: booking._id },
          { status: BookingStatus.IN_PROGRESS }
        );
        if (dbSession) bookingUpdate.session(dbSession);
        await bookingUpdate;
      });
    }

    return session;
  }

  /**
   * Ends an active session and initiates verified settlement.
   */
  public static async endSession(userId: string, sessionId: string) {
    const session = await Session.findById(sessionId).populate('booking');

    if (!session) {
      throw new AppError('Session not found.', 404);
    }

    const booking: any = session.booking;
    const learnerIdStr = booking.learnerId.toString();
    const teacherIdStr = booking.teacherId.toString();

    if (learnerIdStr !== userId && teacherIdStr !== userId) {
      throw new AppError('Unauthorized: Not a participant in this session.', 403);
    }

    if (session.status === SessionStatus.ACTIVE) {
      session.status = SessionStatus.ENDED;
      session.actualEndTime = new Date();
      await session.save();
    }

    return session;
  }

  /**
   * Settles credits based on verified concurrent active duration.
   * Guaranteed IDEMPOTENT: If already settled, returns immediately without re-crediting.
   */
  public static async settleSession(sessionId: string) {
    const session = await Session.findById(sessionId).populate('booking');

    if (!session) {
      throw new AppError('Session not found.', 404);
    }

    // 1. Idempotency Check: Do not settle twice
    if (session.settlementStatus !== SettlementStatus.PENDING) {
      return session;
    }

    const booking: any = session.booking;

    // 2. Determine verified duration in minutes
    let verifiedMinutes = session.verifiedDurationMinutes;
    const inMemoryMinutes = PresenceService.getVerifiedDurationMinutes(sessionId);
    if (inMemoryMinutes > verifiedMinutes) {
      verifiedMinutes = inMemoryMinutes;
    }

    const maxEscrowed = booking.requiredCredits;
    let teacherReward = CreditCalculationService.calculateReward(verifiedMinutes);

    // Teacher cannot receive more than what was escrowed for this booking
    if (teacherReward > maxEscrowed) {
      teacherReward = maxEscrowed;
    }

    // Refund difference back to learner
    const learnerRefund = maxEscrowed - teacherReward;

    // 3. Atomically settle in database transaction with idempotency guard
    const settledSession = await withTransaction(async (dbSession) => {
      // Re-query with lock or conditional check
      const currentQuery = Session.findById(sessionId);
      if (dbSession) currentQuery.session(dbSession);
      const current = await currentQuery;

      if (!current) {
        throw new AppError('Session not found during settlement.', 404);
      }

      if (current.settlementStatus !== SettlementStatus.PENDING) {
        return current;
      }

      // Settle balances and write immutable ledger entries
      await LedgerService.settleSession(dbSession, {
        learnerId: booking.learnerId,
        teacherId: booking.teacherId,
        bookingId: booking._id,
        escrowedAmount: maxEscrowed,
        teacherRewardAmount: teacherReward,
        learnerRefundAmount: learnerRefund,
        verifiedMinutes,
      });

      // Update session status
      current.status = SessionStatus.SETTLED;
      current.actualEndTime = current.actualEndTime || new Date();
      current.verifiedDurationMinutes = verifiedMinutes;
      current.teacherCreditsAwarded = teacherReward;
      current.learnerCreditsRefunded = learnerRefund;
      current.settlementStatus = teacherReward > 0 ? SettlementStatus.SETTLED : SettlementStatus.REFUNDED;
      current.settledAt = new Date();
      await current.save({ session: dbSession });

      // Update booking status to COMPLETED
      const bookingUpdate = Booking.updateOne(
        { _id: booking._id },
        { status: BookingStatus.COMPLETED }
      );
      if (dbSession) bookingUpdate.session(dbSession);
      await bookingUpdate;

      // Notifications
      await Notification.create(
        [
          {
            userId: booking.teacherId,
            type: 'SESSION_SETTLED',
            title: 'Session Settled 💰',
            message: `You earned ${teacherReward} credit(s) for your verified session (${verifiedMinutes} min).`,
            link: '/wallet',
          },
          {
            userId: booking.learnerId,
            type: 'SESSION_SETTLED',
            title: 'Session Completed ✅',
            message: `Session completed. ${teacherReward} credit(s) released${
              learnerRefund > 0 ? `, ${learnerRefund} credit(s) refunded to your balance` : ''
            }.`,
            link: '/wallet',
          },
        ],
        { session: dbSession || undefined, ordered: true }
      );

      // Clean up in-memory presence
      PresenceService.cleanupSession(sessionId);

      return current;
    });

    return settledSession;
  }

  public static async endAndSettleSession(
    userId: string,
    sessionId: string,
    forcedDurationMinutes?: number
  ) {
    await this.endSession(userId, sessionId);

    if (forcedDurationMinutes !== undefined) {
      await Session.updateOne(
        { _id: sessionId },
        { verifiedDurationMinutes: forcedDurationMinutes }
      );
    }

    return await this.settleSession(sessionId);
  }

  public static async getSessionById(userId: string, sessionId: string) {
    const session = await Session.findById(sessionId)
      .populate({
        path: 'booking',
        populate: [
          { path: 'teacher', select: 'id fullName avatarUrl email' },
          { path: 'learner', select: 'id fullName avatarUrl email' },
          { path: 'skill', select: 'id name categoryId' },
        ],
      });

    if (!session) {
      throw new AppError('Session not found.', 404);
    }

    const booking: any = session.booking;
    const learnerIdStr = booking?.learnerId?._id?.toString() || booking?.learnerId?.toString();
    const teacherIdStr = booking?.teacherId?._id?.toString() || booking?.teacherId?.toString();

    if (learnerIdStr !== userId && teacherIdStr !== userId) {
      throw new AppError('Unauthorized to access this session.', 403);
    }

    return session;
  }

  /**
   * Helper for evaluation / demo: instantly marks session duration verified to booked duration and settles.
   */
  public static async quickSettleForEvaluation(sessionId: string) {
    const session = await Session.findById(sessionId).populate('booking');
    if (!session) throw new AppError('Session not found.', 404);

    const booking: any = session.booking;
    session.verifiedDurationMinutes = booking.durationMinutes;
    await session.save();

    return await this.settleSession(sessionId);
  }
}
