import { Request, Response, NextFunction } from 'express';
import { DiscoveryService } from '../services/discovery.service.js';
import { SkillLevel } from '../shared/types/index.js';

export class DiscoveryController {
  public static async discover(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        q,
        categoryId,
        categorySlug,
        level,
        minRating,
        page,
        limit,
      } = req.query as Record<string, string | undefined>;

      const results = await DiscoveryService.discoverMentors({
        query: q,
        categoryId,
        categorySlug,
        level: level as SkillLevel | undefined,
        minRating: minRating ? parseFloat(minRating) : undefined,
        page: page ? parseInt(page, 10) : 1,
        limit: limit ? parseInt(limit, 10) : 12,
      });

      res.json({ success: true, data: results });
    } catch (err) {
      next(err);
    }
  }
}
