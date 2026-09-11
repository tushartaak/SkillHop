import {
  User,
  CreditAccount,
  UserSkill,
  Availability,
  Review,
  Booking,
  Session,
} from '../models/index.js';
import { AppError } from '../middleware/error.middleware.js';
import { UpdateProfileInput } from '../shared/validation/index.js';
import { BookingStatus, SessionStatus } from '../shared/types/index.js';

export class UserService {
  public static async getUserProfile(userId: string) {
    const user = await User.findById(userId);

    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    const [creditAccount, skills, availabilities, receivedReviews] = await Promise.all([
      CreditAccount.findOne({ userId: user._id }),
      UserSkill.find({ userId: user._id }).populate({
        path: 'skill',
        populate: { path: 'category' },
      }),
      Availability.find({ userId: user._id, isActive: true }).sort({
        dayOfWeek: 1,
        startTime: 1,
      }),
      Review.find({ targetUserId: user._id })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('reviewer', 'id fullName avatarUrl'),
    ]);

    // Aggregate statistics
    const reviewsAggregate = await Review.aggregate([
      { $match: { targetUserId: user._id } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    const teacherBookings = await Booking.find({
      teacherId: user._id,
      status: BookingStatus.COMPLETED,
    });
    const teacherBookingIds = teacherBookings.map((b) => b._id);

    const learnerBookings = await Booking.find({
      learnerId: user._id,
      status: BookingStatus.COMPLETED,
    });
    const learnerBookingIds = learnerBookings.map((b) => b._id);

    const [settledTeacherSessions, settledLearnerSessions] = await Promise.all([
      Session.find({
        bookingId: { $in: teacherBookingIds },
        status: SessionStatus.SETTLED,
      }),
      Session.find({
        bookingId: { $in: learnerBookingIds },
        status: SessionStatus.SETTLED,
      }),
    ]);

    const teachingMinutes = settledTeacherSessions.reduce(
      (sum, s) => sum + (s.verifiedDurationMinutes || 0),
      0
    );
    const learningMinutes = settledLearnerSessions.reduce(
      (sum, s) => sum + (s.verifiedDurationMinutes || 0),
      0
    );

    const avg = reviewsAggregate[0]?.avgRating;
    const totalReviews = reviewsAggregate[0]?.count || 0;

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      bio: user.bio,
      location: user.location,
      avatarUrl: user.avatarUrl,
      role: user.role,
      createdAt: user.createdAt,
      credits: {
        available: creditAccount?.availableBalance ?? 0,
        escrowed: creditAccount?.escrowBalance ?? 0,
        totalEarned: creditAccount?.totalEarned ?? 0,
        totalSpent: creditAccount?.totalSpent ?? 0,
      },
      stats: {
        averageRating: avg ? Number(avg.toFixed(1)) : 5.0,
        totalReviews,
        completedSessions: settledTeacherSessions.length + settledLearnerSessions.length,
        teachingHours: Number((teachingMinutes / 60).toFixed(1)),
        learningHours: Number((learningMinutes / 60).toFixed(1)),
      },
      skillsOffered: skills.filter((s) => s.type === 'TEACH'),
      skillsDesired: skills.filter((s) => s.type === 'LEARN'),
      availabilities,
      recentReviews: receivedReviews,
    };
  }

  public static async updateProfile(userId: string, input: UpdateProfileInput) {
    const updated = await User.findByIdAndUpdate(
      userId,
      {
        ...(input.fullName !== undefined && { fullName: input.fullName }),
        ...(input.bio !== undefined && { bio: input.bio || null }),
        ...(input.location !== undefined && { location: input.location || null }),
        ...(input.avatarUrl !== undefined && { avatarUrl: input.avatarUrl || null }),
      },
      { new: true }
    );

    if (!updated) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    return updated;
  }
}
