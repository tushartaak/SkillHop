import mongoose, { Schema, Document } from 'mongoose';

export interface ISkillCategory extends Document {
  _id: mongoose.Types.ObjectId;
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const SkillCategorySchema = new Schema<ISkillCategory>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      default: null,
    },
    icon: {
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

SkillCategorySchema.virtual('skills', {
  ref: 'Skill',
  localField: '_id',
  foreignField: 'categoryId',
});

export const SkillCategory =
  mongoose.models.SkillCategory ||
  mongoose.model<ISkillCategory>('SkillCategory', SkillCategorySchema);
