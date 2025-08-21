import { Router } from 'express';
import auth from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { prioritizeSchema, scheduleGenerateSchema, breakdownSchema } from '../schemas/ai.schema.js';
import { prioritize, scheduleGenerate, breakdown } from '../controllers/ai.controller.js';
import { aiLimiter, aiCostlyLimiter } from '../middlewares/rateLimit.js';

const router = Router();

router.use(auth);
router.use(aiLimiter); 

router.post('/prioritize', validate(prioritizeSchema), prioritize);
router.post('/schedule/generate', aiCostlyLimiter, validate(scheduleGenerateSchema), scheduleGenerate);
router.post('/task/:id/breakdown', aiCostlyLimiter, validate(breakdownSchema), breakdown);

export default router;
