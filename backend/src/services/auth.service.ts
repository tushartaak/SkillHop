import bcrypt from 'bcryptjs';
import { User, CreditAccount, Notification } from '../models/index.js';
import { AppError } from '../middleware/error.middleware.js';
import { RegisterInput, LoginInput } from '../shared/validation/index.js';
import { LedgerService } from './ledger.service.js';
import { signAccessToken, TokenPayload } from '../utils/token.js';
import { INITIAL_STARTER_CREDITS } from '../shared/constants/credits.js';
import { withTransaction } from '../config/database.js';

export class AuthService {
  public static async register(input: RegisterInput) {
    const existing = await User.findOne({ email: input.email.toLowerCase() });

    if (existing) {
      throw new AppError('An account with this email address already exists.', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    // Atomically create user, credit account, and 5-credit SYSTEM_GRANT ledger transaction
    const newUser = await withTransaction(async (session) => {
      const [createdUser] = await User.create(
        [
          {
            email: input.email.toLowerCase(),
            passwordHash,
            fullName: input.fullName,
            bio: input.bio || null,
            location: input.location || null,
            avatarUrl: input.avatarUrl || null,
          },
        ],
        { session: session || undefined }
      );

      // Initialize credit account
      await CreditAccount.create(
        [
          {
            userId: createdUser._id,
            availableBalance: 0,
            escrowBalance: 0,
            totalEarned: 0,
            totalSpent: 0,
          },
        ],
        { session: session || undefined }
      );

      // Grant starter credits via real immutable ledger transaction
      await LedgerService.recordSystemGrant(
        session,
        createdUser._id,
        INITIAL_STARTER_CREDITS,
        'Welcome starter credits'
      );

      // Create welcome notification
      await Notification.create(
        [
          {
            userId: createdUser._id,
            type: 'WELCOME',
            title: 'Welcome to SkillHop! 🚀',
            message: `You have been awarded ${INITIAL_STARTER_CREDITS} starter credits. Explore skills to start your peer exchange journey!`,
            link: '/discover',
          },
        ],
        { session: session || undefined }
      );

      return createdUser;
    });

    const tokenPayload: TokenPayload = {
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    };

    const token = signAccessToken(tokenPayload);

    return {
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        bio: newUser.bio,
        location: newUser.location,
        avatarUrl: newUser.avatarUrl,
        role: newUser.role,
        availableCredits: INITIAL_STARTER_CREDITS,
        escrowCredits: 0,
      },
      token,
    };
  }

  public static async login(input: LoginInput) {
    const user = await User.findOne({ email: input.email.toLowerCase() });

    if (!user) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const account = await CreditAccount.findOne({ userId: user._id });

    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const token = signAccessToken(tokenPayload);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        bio: user.bio,
        location: user.location,
        avatarUrl: user.avatarUrl,
        role: user.role,
        availableCredits: account?.availableBalance ?? 0,
        escrowCredits: account?.escrowBalance ?? 0,
      },
      token,
    };
  }

  public static async getCurrentUser(userId: string) {
    const user = await User.findById(userId);

    if (!user) {
      throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
    }

    const account = await CreditAccount.findOne({ userId: user._id });

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      bio: user.bio,
      location: user.location,
      avatarUrl: user.avatarUrl,
      role: user.role,
      availableCredits: account?.availableBalance ?? 0,
      escrowCredits: account?.escrowBalance ?? 0,
      totalEarned: account?.totalEarned ?? 0,
      totalSpent: account?.totalSpent ?? 0,
    };
  }
}
