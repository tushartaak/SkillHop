import mongoose, { Schema, Document } from 'mongoose';

export interface ISessionParticipant extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  sessionId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  role: string;
  joinedAt: Date;
  leftAt?: Date | null;
  totalActiveSeconds: number;
}

const SessionParticipantSchema = new Schema<ISessionParticipant>(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    role: {
      type: String,
      required: true,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    leftAt: {
      type: Date,
      default: null,
    },
    totalActiveSeconds: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        ret.sessionId = ret.sessionId?.toString?.() || ret.sessionId;
        ret.userId = ret.userId?.toString?.() || ret.userId;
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
        ret.userId = ret.userId?.toString?.() || ret.userId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

SessionParticipantSchema.index({ sessionId: 1, userId: 1 }, { unique: true });

export const SessionParticipant =
  mongoose.models.SessionParticipant ||
  mongoose.model<ISessionParticipant>('SessionParticipant', SessionParticipantSchema);
