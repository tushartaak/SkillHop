import {
  User,
  UserSkill,
  Skill,
  SkillCategory,
  Availability,
  Review,
  Booking,
  Session,
} from '../models/index.js';
import { UserSkillType, SkillLevel, BookingStatus, SessionStatus } from '../shared/types/index.js';

export interface DiscoveryFilters {
  query?: string;
  categoryId?: string;
  categorySlug?: string;
  level?: SkillLevel;
  minRating?: number;
  page?: number;
  limit?: number;
}

export class DiscoveryService {
  public static async discoverMentors(filters: DiscoveryFilters) {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, Math.max(1, filters.limit || 12));

    // Resolve category if slug is provided
    let targetCategoryId = filters.categoryId;
    if (!targetCategoryId && filters.categorySlug) {
      const cat = await SkillCategory.findOne({ slug: filters.categorySlug });
      if (cat) {
        targetCategoryId = cat.id;
      } else {
        return {
          mentors: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        };
      }
    }

    // 1. Find all skills matching category or query
    const skillQuery: any = {};
    if (targetCategoryId) {
      skillQuery.categoryId = targetCategoryId;
    }
    const matchingSkills = await Skill.find(skillQuery);
    const skillIds = matchingSkills.map((s) => s._id);

    // 2. Build UserSkill match
    const userSkillQuery: any = {
      type: UserSkillType.TEACH,
    };
    if (targetCategoryId) {
      userSkillQuery.skillId = { $in: skillIds };
    }
    if (filters.level) {
      userSkillQuery.experienceLevel = filters.level;
    }

    const teachSkills = await UserSkill.find(userSkillQuery);
    const mentorUserIds = Array.from(new Set(teachSkills.map((ts) => ts.userId.toString())));

    if (mentorUserIds.length === 0) {
      return {
        mentors: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
      };
    }

    // 3. User query with search filter
    const userFilter: any = {
      _id: { $in: mentorUserIds },
    };

    if (filters.query) {
      const q = filters.query.trim();
      const matchingSkillIds = matchingSkills
        .filter((s) => new RegExp(q, 'i').test(s.name))
        .map((s) => s._id);

      const userIdsWithMatchingSkill = teachSkills
        .filter((ts) => matchingSkillIds.some((sid) => sid.equals(ts.skillId)))
        .map((ts) => ts.userId.toString());

      userFilter.$or = [
        { fullName: { $regex: q, $options: 'i' } },
        { bio: { $regex: q, $options: 'i' } },
        { _id: { $in: userIdsWithMatchingSkill } },
      ];
    }

    const total = await User.countDocuments(userFilter);
    const users = await User.find(userFilter)
      .skip((page - 1) * limit)
      .limit(limit);

    const userObjIds = users.map((u) => u._id);

    // Fetch related data for loaded mentors in parallel
    const [allUserSkills, allAvailabilities, allReviews, allBookings] = await Promise.all([
      UserSkill.find({
        userId: { $in: userObjIds },
        type: UserSkillType.TEACH,
      }).populate({
        path: 'skill',
        populate: { path: 'category' },
      }),
      Availability.find({
        userId: { $in: userObjIds },
        isActive: true,
      }),
      Review.find({
        targetUserId: { $in: userObjIds },
      }),
      Booking.find({
        teacherId: { $in: userObjIds },
        status: BookingStatus.COMPLETED,
      }),
    ]);

    // Grouping helpers
    const skillsByUser = new Map<string, any[]>();
    for (const s of allUserSkills) {
      const uid = s.userId.toString();
      if (!skillsByUser.has(uid)) skillsByUser.set(uid, []);
      skillsByUser.get(uid)!.push(s);
    }

    const availByUser = new Map<string, any[]>();
    for (const a of allAvailabilities) {
      const uid = a.userId.toString();
      if (!availByUser.has(uid)) availByUser.set(uid, []);
      availByUser.get(uid)!.push(a);
    }

    const reviewsByUser = new Map<string, any[]>();
    for (const r of allReviews) {
      const uid = r.targetUserId.toString();
      if (!reviewsByUser.has(uid)) reviewsByUser.set(uid, []);
      reviewsByUser.get(uid)!.push(r);
    }

    const bookingsByUser = new Map<string, any[]>();
    for (const b of allBookings) {
      const uid = b.teacherId.toString();
      if (!bookingsByUser.has(uid)) bookingsByUser.set(uid, []);
      bookingsByUser.get(uid)!.push(b);
    }

    // Format mentors
    let mentors = users.map((u) => {
      const uid = u.id;
      const userReviews = reviewsByUser.get(uid) || [];
      const userSkills = skillsByUser.get(uid) || [];
      const userAvail = availByUser.get(uid) || [];
      const userBookings = bookingsByUser.get(uid) || [];

      const totalReviews = userReviews.length;
      const avgRating =
        totalReviews > 0
          ? Number(
              (
                userReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
              ).toFixed(1)
            )
          : 5.0;

      return {
        id: u.id,
        fullName: u.fullName,
        bio: u.bio,
        location: u.location,
        avatarUrl: u.avatarUrl,
        averageRating: avgRating,
        totalReviews,
        completedSessions: userBookings.length,
        hasActiveAvailability: userAvail.length > 0,
        skills: userSkills.map((s) => ({
          id: s.skillId.toString(),
          name: (s.skill as any)?.name || '',
          level: s.experienceLevel,
          category: (s.skill as any)?.category?.name || '',
          yearsOfExperience: s.yearsOfExperience,
        })),
      };
    });

    if (filters.minRating) {
      mentors = mentors.filter((m) => m.averageRating >= filters.minRating!);
    }

    return {
      mentors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
