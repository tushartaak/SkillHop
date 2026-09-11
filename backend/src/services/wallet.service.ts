import { CreditAccount, CreditLedger } from '../models/index.js';
import { AppError } from '../middleware/error.middleware.js';

export class WalletService {
  public static async getWalletSummary(userId: string) {
    const account = await CreditAccount.findOne({ userId });

    if (!account) {
      throw new AppError('Credit account not found.', 404);
    }

    return {
      availableBalance: account.availableBalance,
      escrowBalance: account.escrowBalance,
      totalEarned: account.totalEarned,
      totalSpent: account.totalSpent,
      lastUpdated: account.updatedAt,
    };
  }

  public static async getLedgerHistory(userId: string, page = 1, limit = 20) {
    const skip = (Math.max(1, page) - 1) * limit;

    const [total, transactions] = await Promise.all([
      CreditLedger.countDocuments({ userId }),
      CreditLedger.find({ userId })
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .populate({
          path: 'booking',
          select: 'bookingRef skillId',
          populate: { path: 'skill', select: 'name' },
          strictPopulate: false,
        }),
    ]);

    return {
      transactions: transactions.map((t) => {
        const json: any = t.toJSON();
        if (json.booking && (json.booking as any).skill) {
          json.booking.skill = { name: (json.booking.skill as any).name };
        }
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
