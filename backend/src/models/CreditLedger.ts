import mongoose, { Schema, Document } from 'mongoose';
import { LedgerTransactionType } from '../shared/types/index.js';

export interface ICreditLedger extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  transactionRef: string;
  userId: mongoose.Types.ObjectId;
  bookingId?: mongoose.Types.ObjectId | null;
  type: LedgerTransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  status: string;
  description: string;
  metadata?: Record<string, any> | null;
  createdAt: Date;
  updatedAt: Date;
}

const CreditLedgerSchema = new Schema<ICreditLedger>(
  {
    transactionRef: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
    type: {
      type: String,
      enum: Object.values(LedgerTransactionType),
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    balanceBefore: {
      type: Number,
      required: true,
    },
    balanceAfter: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      default: 'COMPLETED',
    },
    description: {
      type: String,
      required: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        ret.userId = ret.userId?.toString?.() || ret.userId;
        if (ret.bookingId) ret.bookingId = ret.bookingId.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        ret.userId = ret.userId?.toString?.() || ret.userId;
        if (ret.bookingId) ret.bookingId = ret.bookingId.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

CreditLedgerSchema.index({ userId: 1, createdAt: -1 });

CreditLedgerSchema.virtual('booking', {
  ref: 'Booking',
  localField: 'bookingId',
  foreignField: '_id',
  justOne: true,
});

CreditLedgerSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true,
});

export const CreditLedger =
  mongoose.models.CreditLedger ||
  mongoose.model<ICreditLedger>('CreditLedger', CreditLedgerSchema);
