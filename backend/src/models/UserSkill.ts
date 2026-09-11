import mongoose, { Schema, Document } from 'mongoose';
import { UserSkillType, SkillLevel } from '../shared/types/index.js';

export interface IUserSkill extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  userId: mongoose.Types.ObjectId;
  skillId: mongoose.Types.ObjectId;
  type: UserSkillType;
  experienceLevel: SkillLevel;
  yearsOfExperience?: number | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSkillSchema = new Schema<IUserSkill>(
  {
    userId: {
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
    type: {
      type: String,
      enum: Object.values(UserSkillType),
      required: true,
      index: true,
    },
    experienceLevel: {
      type: String,
      enum: Object.values(SkillLevel),
      default: SkillLevel.BEGINNER,
    },
    yearsOfExperience: {
      type: Number,
      default: null,
    },
    notes: {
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
        ret.userId = ret.userId?.toString?.() || ret.userId;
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
        ret.userId = ret.userId?.toString?.() || ret.userId;
        ret.skillId = ret.skillId?.toString?.() || ret.skillId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

UserSkillSchema.index({ userId: 1, skillId: 1, type: 1 }, { unique: true });

UserSkillSchema.virtual('skill', {
  ref: 'Skill',
  localField: 'skillId',
  foreignField: '_id',
  justOne: true,
});

UserSkillSchema.virtual('user', {
  ref: 'User',
  localField: 'userId',
  foreignField: '_id',
  justOne: true,
});

export const UserSkill =
  mongoose.models.UserSkill ||
  mongoose.model<IUserSkill>('UserSkill', UserSkillSchema);
