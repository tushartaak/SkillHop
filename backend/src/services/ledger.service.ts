import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { CreditAccount, CreditLedger } from '../models/index.js';
import { LedgerTransactionType } from '../shared/types/index.js';
import { AppError } from '../middleware/error.middleware.js';

export class LedgerService {
  /**
   * Helper to generate human-readable transaction references.
   */
  public static generateTransactionRef(prefix: string): string {
    return `${prefix}-${uuidv4().substring(0, 8).toUpperCase()}`;
  }

  /**
   * Grants starter credits to newly registered users.
   */
  public static async recordSystemGrant(
    session: mongoose.ClientSession | undefined,
    userId: string | mongoose.Types.ObjectId,
    amount = 5,
    reason = 'Welcome starter credits'
  ) {
    const accountQuery = CreditAccount.findOne({ userId });
    if (session) accountQuery.session(session);
    const account = await accountQuery;

    if (!account) {
      throw new AppError('Credit account not found.', 404, 'ACCOUNT_NOT_FOUND');
    }

    const balanceBefore = account.availableBalance;
    const balanceAfter = balanceBefore + amount;

    account.availableBalance = balanceAfter;
    await account.save({ session });

    const [ledger] = await CreditLedger.create(
      [
        {
          transactionRef: this.generateTransactionRef('GRANT'),
          userId,
          type: LedgerTransactionType.SYSTEM_GRANT,
          amount,
          balanceBefore,
          balanceAfter,
          description: reason,
          metadata: { initialGrant: true },
        },
      ],
      { session: session || undefined }
    );

    return ledger;
  }

  /**
   * Atomically locks credits into escrow for a new booking.
   */
  public static async lockEscrow(
    session: mongoose.ClientSession | undefined,
    learnerId: string | mongoose.Types.ObjectId,
    bookingId: string | mongoose.Types.ObjectId,
    requiredCredits: number
  ) {
    const accountQuery = CreditAccount.findOne({ userId: learnerId });
    if (session) accountQuery.session(session);
    const account = await accountQuery;

    if (!account) {
      throw new AppError('Credit account not found.', 404, 'ACCOUNT_NOT_FOUND');
    }

    if (account.availableBalance < requiredCredits) {
      throw new AppError(
        `Insufficient credits. You have ${account.availableBalance} credits available, but this session requires ${requiredCredits}.`,
        400,
        'INSUFFICIENT_CREDITS'
      );
    }

    const balanceBefore = account.availableBalance;
    const balanceAfter = balanceBefore - requiredCredits;

    account.availableBalance = balanceAfter;
    account.escrowBalance = account.escrowBalance + requiredCredits;
    await account.save({ session });

    const [ledger] = await CreditLedger.create(
      [
        {
          transactionRef: this.generateTransactionRef('ESCROW'),
          userId: learnerId,
          bookingId,
          type: LedgerTransactionType.BOOKING_ESCROW,
          amount: -requiredCredits,
          balanceBefore,
          balanceAfter,
          description: `Credits escrowed for session booking (${requiredCredits} credits)`,
          metadata: { bookingId: bookingId.toString(), escrowAmount: requiredCredits },
        },
      ],
      { session: session || undefined }
    );

    return ledger;
  }

  /**
   * Atomically settles escrowed credits:
   * - Deducts escrow from learner
   * - Adds reward credits to teacher available balance
   * - Increments learner totalSpent and teacher totalEarned
   * - Refunds any remaining difference to learner available balance
   */
  public static async settleSession(
    session: mongoose.ClientSession | undefined,
    params: {
      learnerId: string | mongoose.Types.ObjectId;
      teacherId: string | mongoose.Types.ObjectId;
      bookingId: string | mongoose.Types.ObjectId;
      escrowedAmount: number;
      teacherRewardAmount: number;
      learnerRefundAmount: number;
      verifiedMinutes: number;
    }
  ) {
    const {
      learnerId,
      teacherId,
      bookingId,
      escrowedAmount,
      teacherRewardAmount,
      learnerRefundAmount,
      verifiedMinutes,
    } = params;

    // 1. Update learner account (deduct escrow, add refund to available if any)
    const learnerQuery = CreditAccount.findOne({ userId: learnerId });
    if (session) learnerQuery.session(session);
    const learnerAccount = await learnerQuery;

    if (!learnerAccount) {
      throw new AppError('Learner credit account not found.', 404, 'ACCOUNT_NOT_FOUND');
    }

    const learnerNewEscrow = learnerAccount.escrowBalance - escrowedAmount;
    if (learnerNewEscrow < 0) {
      throw new AppError('Learner escrow balance corrupted or already released.', 500, 'ESCROW_CORRUPTED');
    }

    const learnerNewAvailable = learnerAccount.availableBalance + learnerRefundAmount;
    const learnerNewSpent = learnerAccount.totalSpent + teacherRewardAmount;

    learnerAccount.escrowBalance = learnerNewEscrow;
    learnerAccount.availableBalance = learnerNewAvailable;
    learnerAccount.totalSpent = learnerNewSpent;
    await learnerAccount.save({ session });

    // 2. Update teacher account (add reward to available, increment totalEarned)
    const teacherQuery = CreditAccount.findOne({ userId: teacherId });
    if (session) teacherQuery.session(session);
    const teacherAccount = await teacherQuery;

    if (!teacherAccount) {
      throw new AppError('Teacher credit account not found.', 404, 'ACCOUNT_NOT_FOUND');
    }

    const teacherNewAvailable = teacherAccount.availableBalance + teacherRewardAmount;
    const teacherNewEarned = teacherAccount.totalEarned + teacherRewardAmount;

    teacherAccount.availableBalance = teacherNewAvailable;
    teacherAccount.totalEarned = teacherNewEarned;
    await teacherAccount.save({ session });

    // 3. Record Teacher Settlement Ledger Entry
    if (teacherRewardAmount > 0) {
      await CreditLedger.create(
        [
          {
            transactionRef: this.generateTransactionRef('SETTLE'),
            userId: teacherId,
            bookingId,
            type: LedgerTransactionType.SESSION_SETTLEMENT,
            amount: teacherRewardAmount,
            balanceBefore: teacherAccount.availableBalance - teacherRewardAmount,
            balanceAfter: teacherNewAvailable,
            description: `Earned ${teacherRewardAmount} credit(s) for teaching session (${verifiedMinutes} verified mins)`,
            metadata: { bookingId: bookingId.toString(), verifiedMinutes, role: 'TEACHER' },
          },
        ],
        { session: session || undefined }
      );
    }

    // 4. Record Learner Refund Ledger Entry if any refund
    if (learnerRefundAmount > 0) {
      await CreditLedger.create(
        [
          {
            transactionRef: this.generateTransactionRef('REFUND'),
            userId: learnerId,
            bookingId,
            type: LedgerTransactionType.ESCROW_REFUND,
            amount: learnerRefundAmount,
            balanceBefore: learnerAccount.availableBalance - learnerRefundAmount,
            balanceAfter: learnerNewAvailable,
            description: `Escrow refund of ${learnerRefundAmount} credit(s) for session (${verifiedMinutes} verified mins)`,
            metadata: { bookingId: bookingId.toString(), verifiedMinutes, refundAmount: learnerRefundAmount },
          },
        ],
        { session: session || undefined }
      );
    }
  }

  /**
   * Refund 100% of escrow back to learner on cancellation or expired booking.
   */
  public static async cancelAndRefundEscrow(
    session: mongoose.ClientSession | undefined,
    learnerId: string | mongoose.Types.ObjectId,
    bookingId: string | mongoose.Types.ObjectId,
    escrowAmount: number,
    reason: string
  ) {
    const accountQuery = CreditAccount.findOne({ userId: learnerId });
    if (session) accountQuery.session(session);
    const account = await accountQuery;

    if (!account) {
      throw new AppError('Credit account not found.', 404, 'ACCOUNT_NOT_FOUND');
    }

    const balanceBefore = account.availableBalance;
    const balanceAfter = balanceBefore + escrowAmount;
    const newEscrow = account.escrowBalance - escrowAmount;

    if (newEscrow < 0) {
      throw new AppError('Escrow balance insufficient for refund.', 500, 'ESCROW_ERROR');
    }

    account.availableBalance = balanceAfter;
    account.escrowBalance = newEscrow;
    await account.save({ session });

    const [ledger] = await CreditLedger.create(
      [
        {
          transactionRef: this.generateTransactionRef('REFUND'),
          userId: learnerId,
          bookingId,
          type: LedgerTransactionType.ESCROW_REFUND,
          amount: escrowAmount,
          balanceBefore,
          balanceAfter,
          description: `Booking cancelled refund: ${reason}`,
          metadata: { bookingId: bookingId.toString(), reason },
        },
      ],
      { session: session || undefined }
    );

    return ledger;
  }

  /**
   * Admin manual adjustment with mandatory immutable ledger audit trail.
   */
  public static async recordAdminAdjustment(
    session: mongoose.ClientSession | undefined,
    userId: string | mongoose.Types.ObjectId,
    amount: number,
    description: string
  ) {
    const accountQuery = CreditAccount.findOne({ userId });
    if (session) accountQuery.session(session);
    const account = await accountQuery;

    if (!account) {
      throw new AppError('Credit account not found.', 404, 'ACCOUNT_NOT_FOUND');
    }

    const balanceBefore = account.availableBalance;
    const balanceAfter = balanceBefore + amount;

    if (balanceAfter < 0) {
      throw new AppError('Adjustment would cause negative balance.', 400, 'NEGATIVE_BALANCE_NOT_ALLOWED');
    }

    account.availableBalance = balanceAfter;
    await account.save({ session });

    const [ledger] = await CreditLedger.create(
      [
        {
          transactionRef: this.generateTransactionRef('ADMIN'),
          userId,
          type: LedgerTransactionType.ADMIN_ADJUSTMENT,
          amount,
          balanceBefore,
          balanceAfter,
          description: `Admin adjustment: ${description}`,
          metadata: { manualAdjustment: true },
        },
      ],
      { session: session || undefined }
    );

    return ledger;
  }
}
