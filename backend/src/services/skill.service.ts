import { SkillCategory, Skill, UserSkill } from '../models/index.js';
import { CreateUserSkillInput } from '../shared/validation/index.js';
import { AppError } from '../middleware/error.middleware.js';

export class SkillService {
  public static async getCategories() {
    const categories = await SkillCategory.find().sort({ name: 1 });

    const counts = await Skill.aggregate([
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

    return categories.map((cat) => {
      const json: any = cat.toJSON();
      json._count = { skills: countMap.get(cat.id) || 0 };
      return json;
    });
  }

  public static async getSkills(categoryId?: string, search?: string) {
    const filter: any = {};
    if (categoryId) {
      filter.categoryId = categoryId;
    }
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const skills = await Skill.find(filter)
      .sort({ name: 1 })
      .populate('category');

    const skillIds = skills.map((s) => s._id);
    const userSkillCounts = await UserSkill.aggregate([
      { $match: { skillId: { $in: skillIds } } },
      { $group: { _id: '$skillId', count: { $sum: 1 } } },
    ]);
    const userSkillCountMap = new Map(
      userSkillCounts.map((u) => [u._id.toString(), u.count])
    );

    return skills.map((s) => {
      const json: any = s.toJSON();
      json._count = { userSkills: userSkillCountMap.get(s.id) || 0 };
      return json;
    });
  }

  public static async addUserSkill(userId: string, input: CreateUserSkillInput) {
    let skillId = input.skillId;

    if (!skillId) {
      if (!input.skillName || !input.categoryId) {
        throw new AppError('Skill name and category are required to create a new skill.', 400);
      }

      // Find or create skill
      let existingSkill = await Skill.findOne({
        name: { $regex: `^${input.skillName.trim()}$`, $options: 'i' },
        categoryId: input.categoryId,
      });

      if (!existingSkill) {
        existingSkill = await Skill.create({
          name: input.skillName.trim(),
          categoryId: input.categoryId,
        });
      }

      skillId = existingSkill.id;
    }

    // Check duplicate user skill
    const existing = await UserSkill.findOne({
      userId,
      skillId,
      type: input.type,
    });

    if (existing) {
      throw new AppError('You have already added this skill to your profile.', 409, 'SKILL_ALREADY_ADDED');
    }

    const created = await UserSkill.create({
      userId,
      skillId,
      type: input.type,
      experienceLevel: input.experienceLevel,
      yearsOfExperience: input.yearsOfExperience || null,
      notes: input.notes || null,
    });

    const populated = await UserSkill.findById(created._id)
      .populate({
        path: 'skill',
        populate: { path: 'category' },
      });

    return populated;
  }

  public static async removeUserSkill(userId: string, userSkillId: string) {
    const userSkill = await UserSkill.findById(userSkillId);

    if (!userSkill || userSkill.userId.toString() !== userId) {
      throw new AppError('Skill not found on your profile.', 404);
    }

    await UserSkill.findByIdAndDelete(userSkillId);

    return { message: 'Skill successfully removed.' };
  }
}
