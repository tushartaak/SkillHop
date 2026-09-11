import mongoose, { Schema, Document } from 'mongoose';

export interface ISkill extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  name: string;
  categoryId: mongoose.Types.ObjectId;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const SkillSchema = new Schema<ISkill>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'SkillCategory',
      required: true,
      index: true,
    },
    description: {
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
        ret.categoryId = ret.categoryId?.toString?.() || ret.categoryId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        ret.categoryId = ret.categoryId?.toString?.() || ret.categoryId;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

SkillSchema.virtual('category', {
  ref: 'SkillCategory',
  localField: 'categoryId',
  foreignField: '_id',
  justOne: true,
});

SkillSchema.virtual('userSkills', {
  ref: 'UserSkill',
  localField: '_id',
  foreignField: 'skillId',
});

export const Skill = mongoose.models.Skill || mongoose.model<ISkill>('Skill', SkillSchema);
