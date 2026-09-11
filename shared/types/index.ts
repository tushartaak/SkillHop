export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export enum SkillLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
  EXPERT = 'EXPERT',
}

export enum UserSkillType {
  TEACH = 'TEACH',
  LEARN = 'LEARN',
}

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
  DISPUTED = 'DISPUTED',
}

export enum SessionStatus {
  SCHEDULED = 'SCHEDULED',
  ACTIVE = 'ACTIVE',
  ENDED = 'ENDED',
  VERIFIED = 'VERIFIED',
  SETTLED = 'SETTLED',
}

export enum SettlementStatus {
  PENDING = 'PENDING',
  SETTLED = 'SETTLED',
  REFUNDED = 'REFUNDED',
}

export enum LedgerTransactionType {
  SYSTEM_GRANT = 'SYSTEM_GRANT',
  BOOKING_ESCROW = 'BOOKING_ESCROW',
  SESSION_SETTLEMENT = 'SESSION_SETTLEMENT',
  ESCROW_REFUND = 'ESCROW_REFUND',
  ADMIN_ADJUSTMENT = 'ADMIN_ADJUSTMENT',
}

export interface UserSummary {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  bio?: string | null;
  location?: string | null;
  role: UserRole;
  averageRating: number;
  totalReviews: number;
  completedSessions: number;
  teachingHours: number;
  learningHours: number;
  createdAt: string;
}

export interface CreditAccountSummary {
  availableBalance: number;
  escrowBalance: number;
  totalEarned: number;
  totalSpent: number;
}

export interface SkillCategoryDto {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
}

export interface SkillDto {
  id: string;
  name: string;
  categoryId: string;
  category?: SkillCategoryDto;
  description?: string | null;
}

export interface UserSkillDto {
  id: string;
  userId: string;
  skillId: string;
  skill: SkillDto;
  type: UserSkillType;
  experienceLevel: SkillLevel;
  yearsOfExperience?: number | null;
  notes?: string | null;
}

export interface AvailabilitySlotDto {
  id: string;
  userId: string;
  dayOfWeek: number; // 0=Sunday, 1=Monday, ...
  startTime: string; // HH:MM
  endTime: string;   // HH:MM
  slotDurationMinutes: number;
  isActive: boolean;
}

export interface BookingDto {
  id: string;
  bookingRef: string;
  learnerId: string;
  teacherId: string;
  skillId: string;
  skillName?: string;
  learner?: UserSummary;
  teacher?: UserSummary;
  scheduledStartTime: string;
  scheduledEndTime: string;
  durationMinutes: number;
  requiredCredits: number;
  status: BookingStatus;
  notes?: string | null;
  createdAt: string;
  sessionId?: string | null;
}

export interface SessionDto {
  id: string;
  bookingId: string;
  booking?: BookingDto;
  status: SessionStatus;
  actualStartTime?: string | null;
  actualEndTime?: string | null;
  verifiedDurationMinutes: number;
  teacherCreditsAwarded: number;
  learnerCreditsRefunded: number;
  settlementStatus: SettlementStatus;
  settledAt?: string | null;
}

export interface CreditLedgerDto {
  id: string;
  transactionRef: string;
  userId: string;
  bookingId?: string | null;
  type: LedgerTransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  status: string;
  description: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

export interface ReviewDto {
  id: string;
  sessionId: string;
  bookingId: string;
  reviewerId: string;
  targetUserId: string;
  reviewer?: UserSummary;
  rating: number;
  comment?: string | null;
  createdAt: string;
}

export interface NotificationDto {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

// WebRTC and Signaling Types
export interface SignalingOffer {
  sessionId: string;
  sdp: RTCSessionDescriptionInit;
}

export interface SignalingAnswer {
  sessionId: string;
  sdp: RTCSessionDescriptionInit;
}

export interface SignalingCandidate {
  sessionId: string;
  candidate: RTCIceCandidateInit;
}

export interface HeartbeatPayload {
  sessionId: string;
  clientTimestamp: number;
}
