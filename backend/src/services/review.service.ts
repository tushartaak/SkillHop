import { Review, Session, Notification, User } from '../models/index.js';
import { CreateReviewInput } from '../shared/validation/index.js';
import { AppError } from '../middleware/error.middleware.js';
import { SessionStatus } from '../shared/types/index.js';

export class ReviewService {
  public static async createReview(reviewerId: string, input: CreateReviewInput) {
    const session = await Session.findById(input.sessionId).populate('booking');

    if (!session) {
      throw new AppError('Session not found.', 404);
    }

    // Must be a settled session
    if (session.status !== SessionStatus.SETTLED) {
      throw new AppError('You can only rate and review completed, settled sessions.', 400);
    }

    const booking: any = session.booking;
    const learnerIdStr = booking.learnerId.toString();
    const teacherIdStr = booking.teacherId.toString();

    if (learnerIdStr !== reviewerId && teacherIdStr !== reviewerId) {
      throw new AppError('You were not a participant in this session.', 403);
    }

    // Determine target recipient (if reviewer is learner, target is teacher and vice-versa)
    const targetUserId = reviewerId === learnerIdStr ? booking.teacherId : booking.learnerId;

    // Check duplicate review
    const existing = await Review.findOne({
      sessionId: input.sessionId,
      reviewerId,
    });

    if (existing) {
      throw new AppError('You have already submitted a review for this session.', 409, 'DUPLICATE_REVIEW');
    }

    const review = await Review.create({
      sessionId: input.sessionId,
      bookingId: booking._id,
      reviewerId,
      targetUserId,
      rating: input.rating,
      comment: input.comment || null,
    });

    const populatedReview = await Review.findById(review._id).populate(
      'reviewer',
      'id fullName avatarUrl'
    );

    const reviewer = await User.findById(reviewerId);

    // Notify target user
    await Notification.create({
      userId: targetUserId,
      type: 'NEW_REVIEW',
      title: 'New Feedback Received ⭐',
      message: `${reviewer?.fullName || 'A peer'} left you a ${input.rating}-star review.`,
      link: '/profile',
    });

    return populatedReview;
  }

  public static async getUserReviews(userId: string) {
    return await Review.find({ targetUserId: userId })
      .sort({ createdAt: -1 })
      .populate('reviewer', 'id fullName avatarUrl')
      .populate({
        path: 'session',
        populate: {
          path: 'booking',
          select: 'skillId',
          populate: { path: 'skill', select: 'name categoryId' },
        },
      });
  }
}
