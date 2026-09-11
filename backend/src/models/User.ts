import mongoose, { Schema, Document } from 'mongoose';
import { UserRole } from '../shared/types/index.js';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  bio?: string | null;
  location?: string | null;
  avatarUrl?: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    bio: {
      type: String,
      default: null,
    },
    location: {
      type: String,
      default: null,
    },
    avatarUrl: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.USER,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

UserSchema.virtual('creditAccount', {
  ref: 'CreditAccount',
  localField: '_id',
  foreignField: 'userId',
  justOne: true,
});

UserSchema.virtual('skills', {
  ref: 'UserSkill',
  localField: '_id',
  foreignField: 'userId',
});

UserSchema.virtual('availabilities', {
  ref: 'Availability',
  localField: '_id',
  foreignField: 'userId',
});

UserSchema.virtual('receivedReviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'targetUserId',
});

UserSchema.virtual('teacherBookings', {
  ref: 'Booking',
  localField: '_id',
  foreignField: 'teacherId',
});

UserSchema.virtual('learnerBookings', {
  ref: 'Booking',
  localField: '_id',
  foreignField: 'learnerId',
});

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
