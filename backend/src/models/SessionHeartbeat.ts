import mongoose, { Schema, Document } from 'mongoose';

export interface ISessionHeartbeat extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  sessionId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  socketId: string;
  timestamp: Date;
}

const SessionHeartbeatSchema = new Schema<ISessionHeartbeat>(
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
    socketId: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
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

SessionHeartbeatSchema.index({ sessionId: 1, userId: 1, timestamp: 1 });

export const SessionHeartbeat =
  mongoose.models.SessionHeartbeat ||
  mongoose.model<ISessionHeartbeat>('SessionHeartbeat', SessionHeartbeatSchema);
