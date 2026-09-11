import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  sessionId: mongoose.Types.ObjectId;
  bookingId: mongoose.Types.ObjectId;
  reviewerId: mongoose.Types.ObjectId;
  targetUserId: mongoose.Types.ObjectId;
  rating: number;
  comment?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
      index: true,
    },
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      index: true,
    },
    reviewerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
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
        ret.sessionId = ret.sessionId?.toString?.() || ret.sessionId;
        ret.bookingId = ret.bookingId?.toString?.() || ret.bookingId;
        ret.reviewerId = ret.reviewerId?.toString?.() || ret.reviewerId;
        ret.targetUserId = ret.targetUserId?.toString?.() || ret.targetUserId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        ret.sessionId = ret.sessionId?.toString?.() || ret.sessionId;
        ret.bookingId = ret.bookingId?.toString?.() || ret.bookingId;
        ret.reviewerId = ret.reviewerId?.toString?.() || ret.reviewerId;
        ret.targetUserId = ret.targetUserId?.toString?.() || ret.targetUserId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

ReviewSchema.index({ sessionId: 1, reviewerId: 1 }, { unique: true });

ReviewSchema.virtual('reviewer', {
  ref: 'User',
  localField: 'reviewerId',
  foreignField: '_id',
  justOne: true,
});

ReviewSchema.virtual('targetUser', {
  ref: 'User',
  localField: 'targetUserId',
  foreignField: '_id',
  justOne: true,
});

ReviewSchema.virtual('session', {
  ref: 'Session',
  localField: 'sessionId',
  foreignField: '_id',
  justOne: true,
});

ReviewSchema.virtual('booking', {
  ref: 'Booking',
  localField: 'bookingId',
  foreignField: '_id',
  justOne: true,
});

export const Review =
  mongoose.models.Review ||
  mongoose.model<IReview>('Review', ReviewSchema);
