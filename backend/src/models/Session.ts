import mongoose, { Schema, Document } from 'mongoose';
import { SessionStatus, SettlementStatus } from '../shared/types/index.js';

export interface ISession extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  bookingId: mongoose.Types.ObjectId;
  status: SessionStatus;
  actualStartTime?: Date | null;
  actualEndTime?: Date | null;
  verifiedDurationMinutes: number;
  teacherCreditsAwarded: number;
  learnerCreditsRefunded: number;
  settlementStatus: SettlementStatus;
  settledAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const SessionSchema = new Schema<ISession>(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(SessionStatus),
      default: SessionStatus.SCHEDULED,
      index: true,
    },
    actualStartTime: {
      type: Date,
      default: null,
    },
    actualEndTime: {
      type: Date,
      default: null,
    },
    verifiedDurationMinutes: {
      type: Number,
      default: 0,
    },
    teacherCreditsAwarded: {
      type: Number,
      default: 0,
    },
    learnerCreditsRefunded: {
      type: Number,
      default: 0,
    },
    settlementStatus: {
      type: String,
      enum: Object.values(SettlementStatus),
      default: SettlementStatus.PENDING,
    },
    settledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        ret.bookingId = ret.bookingId?.toString?.() || ret.bookingId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        ret.bookingId = ret.bookingId?.toString?.() || ret.bookingId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

SessionSchema.virtual('booking', {
  ref: 'Booking',
  localField: 'bookingId',
  foreignField: '_id',
  justOne: true,
});

SessionSchema.virtual('participants', {
  ref: 'SessionParticipant',
  localField: '_id',
  foreignField: 'sessionId',
});

SessionSchema.virtual('heartbeats', {
  ref: 'SessionHeartbeat',
  localField: '_id',
  foreignField: 'sessionId',
});

SessionSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'sessionId',
});

export const Session =
  mongoose.models.Session ||
  mongoose.model<ISession>('Session', SessionSchema);
