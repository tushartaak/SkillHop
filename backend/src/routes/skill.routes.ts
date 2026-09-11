import { Router } from 'express';
import { SkillController } from '../controllers/skill.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import { createUserSkillSchema } from '../shared/validation/index.js';

const router = Router();

router.get('/categories', SkillController.getCategories);
router.get('/', SkillController.getSkills);
router.post('/user-skills', requireAuth, validateBody(createUserSkillSchema), SkillController.addUserSkill);
router.delete('/user-skills/:id', requireAuth, SkillController.removeUserSkill);

export default router;
