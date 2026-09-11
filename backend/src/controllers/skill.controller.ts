import { Request, Response, NextFunction } from 'express';
import { SkillService } from '../services/skill.service.js';

export class SkillController {
  public static async getCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await SkillService.getCategories();
      res.json({ success: true, data: categories });
    } catch (err) {
      next(err);
    }
  }

  public static async getSkills(req: Request, res: Response, next: NextFunction) {
    try {
      const { categoryId, search } = req.query as { categoryId?: string; search?: string };
      const skills = await SkillService.getSkills(categoryId, search);
      res.json({ success: true, data: skills });
    } catch (err) {
      next(err);
    }
  }

  public static async addUserSkill(req: Request, res: Response, next: NextFunction) {
    try {
      const skill = await SkillService.addUserSkill(req.user!.userId, req.body);
      res.status(201).json({ success: true, data: skill });
    } catch (err) {
      next(err);
    }
  }

  public static async removeUserSkill(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await SkillService.removeUserSkill(req.user!.userId, req.params.id);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }
}
