import {
  User,
  Booking,
  Session,
  Review,
  CreditLedger,
  CreditAccount,
  UserSkill,
} from '../models/index.js';
import { SessionStatus, LedgerTransactionType } from '../shared/types/index.js';

export class AdminService {
  public static async getPlatformMetrics() {
    const [
      totalUsers,
      totalBookings,
      totalSessions,
      completedSessions,
      activeSessions,
      allReviews,
      totalCreditsIssuedAggregate,
      totalCreditsSettledAggregate,
    ] = await Promise.all([
      User.countDocuments(),
      Booking.countDocuments(),
      Session.countDocuments(),
      Session.countDocuments({ status: SessionStatus.SETTLED }),
      Session.countDocuments({ status: SessionStatus.ACTIVE }),
      Review.aggregate([
        { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
      CreditLedger.aggregate([
        { $match: { type: LedgerTransactionType.SYSTEM_GRANT } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      CreditLedger.aggregate([
        { $match: { type: LedgerTransactionType.SESSION_SETTLEMENT } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    return {
      totalUsers,
      totalBookings,
      totalSessions,
      completedSessions,
      activeSessions,
      averageRating: allReviews[0]?.avgRating
        ? Number(allReviews[0].avgRating.toFixed(1))
        : 5.0,
      totalReviews: allReviews[0]?.count || 0,
      totalCreditsIssued: totalCreditsIssuedAggregate[0]?.total ?? 0,
      totalCreditsSettled: totalCreditsSettledAggregate[0]?.total ?? 0,
    };
  }

  public static async getAllUsers(page = 1, limit = 20) {
    const skip = (Math.max(1, page) - 1) * limit;

    const [total, users] = await Promise.all([
      User.countDocuments(),
      User.find()
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
    ]);

    const userObjIds = users.map((u) => u._id);

    const [accounts, learnerBookings, teacherBookings, userSkills] = await Promise.all([
      CreditAccount.find({ userId: { $in: userObjIds } }),
      Booking.find({ learnerId: { $in: userObjIds } }),
      Booking.find({ teacherId: { $in: userObjIds } }),
      UserSkill.find({ userId: { $in: userObjIds } }),
    ]);

    const accountMap = new Map(accounts.map((a) => [a.userId.toString(), a]));
    const learnerCountMap = new Map<string, number>();
    for (const b of learnerBookings) {
      const uid = b.learnerId.toString();
      learnerCountMap.set(uid, (learnerCountMap.get(uid) || 0) + 1);
    }
    const teacherCountMap = new Map<string, number>();
    for (const b of teacherBookings) {
      const uid = b.teacherId.toString();
      teacherCountMap.set(uid, (teacherCountMap.get(uid) || 0) + 1);
    }
    const skillCountMap = new Map<string, number>();
    for (const s of userSkills) {
      const uid = s.userId.toString();
      skillCountMap.set(uid, (skillCountMap.get(uid) || 0) + 1);
    }

    return {
      users: users.map((u) => {
        const uid = u.id;
        const acct = accountMap.get(uid);
        return {
          id: u.id,
          email: u.email,
          fullName: u.fullName,
          role: u.role,
          availableCredits: acct?.availableBalance ?? 0,
          escrowCredits: acct?.escrowBalance ?? 0,
          totalEarned: acct?.totalEarned ?? 0,
          totalSpent: acct?.totalSpent ?? 0,
          learnerBookingsCount: learnerCountMap.get(uid) || 0,
          teacherBookingsCount: teacherCountMap.get(uid) || 0,
          skillsCount: skillCountMap.get(uid) || 0,
          createdAt: u.createdAt,
        };
      }),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  public static async getAllLedger(page = 1, limit = 30) {
    const skip = (Math.max(1, page) - 1) * limit;

    const [total, transactions] = await Promise.all([
      CreditLedger.countDocuments(),
      CreditLedger.find()
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .populate('userId', 'id fullName email')
        .populate('bookingId', 'bookingRef'),
    ]);

    return {
      transactions: transactions.map((t) => {
        const json: any = t.toJSON();
        json.user = t.userId
          ? {
              id: (t.userId as any).id || (t.userId as any)._id?.toString(),
              fullName: (t.userId as any).fullName,
              email: (t.userId as any).email,
            }
          : null;
        json.booking = t.bookingId
          ? {
              bookingRef: (t.bookingId as any).bookingRef,
            }
          : null;
        return json;
      }),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
