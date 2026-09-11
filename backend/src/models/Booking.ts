import mongoose, { Schema, Document } from 'mongoose';
import { BookingStatus } from '../shared/types/index.js';

export interface IBooking extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  bookingRef: string;
  learnerId: mongoose.Types.ObjectId;
  teacherId: mongoose.Types.ObjectId;
  skillId: mongoose.Types.ObjectId;
  scheduledStartTime: Date;
  scheduledEndTime: Date;
  durationMinutes: number;
  requiredCredits: number;
  status: BookingStatus;
  notes?: string | null;
  cancelledReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    bookingRef: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    learnerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    teacherId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skillId: {
      type: Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
      index: true,
    },
    scheduledStartTime: {
      type: Date,
      required: true,
    },
    scheduledEndTime: {
      type: Date,
      required: true,
    },
    durationMinutes: {
      type: Number,
      required: true,
    },
    requiredCredits: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.CONFIRMED,
      index: true,
    },
    notes: {
      type: String,
      default: null,
    },
    cancelledReason: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        ret.learnerId = ret.learnerId?.toString?.() || ret.learnerId;
        ret.teacherId = ret.teacherId?.toString?.() || ret.teacherId;
        ret.skillId = ret.skillId?.toString?.() || ret.skillId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        ret.learnerId = ret.learnerId?.toString?.() || ret.learnerId;
        ret.teacherId = ret.teacherId?.toString?.() || ret.teacherId;
        ret.skillId = ret.skillId?.toString?.() || ret.skillId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

BookingSchema.index({ teacherId: 1, scheduledStartTime: 1 });
BookingSchema.index({ learnerId: 1, scheduledStartTime: 1 });

BookingSchema.virtual('learner', {
  ref: 'User',
  localField: 'learnerId',
  foreignField: '_id',
  justOne: true,
});

BookingSchema.virtual('teacher', {
  ref: 'User',
  localField: 'teacherId',
  foreignField: '_id',
  justOne: true,
});

BookingSchema.virtual('skill', {
  ref: 'Skill',
  localField: 'skillId',
  foreignField: '_id',
  justOne: true,
});

BookingSchema.virtual('session', {
  ref: 'Session',
  localField: '_id',
  foreignField: 'bookingId',
  justOne: true,
});

BookingSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'bookingId',
});

BookingSchema.virtual('ledgers', {
  ref: 'CreditLedger',
  localField: '_id',
  foreignField: 'bookingId',
});

export const Booking =
  mongoose.models.Booking ||
  mongoose.model<IBooking>('Booking', BookingSchema);
