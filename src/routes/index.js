import { Router } from 'express';
import authRoutes from './auth.routes.js';
import taskRoutes from './task.routes.js';
import aiRoutes from './ai.routes.js';
import planRoutes from './plan.routes.js';
import activityRoutes from './activity.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);
router.use('/ai', aiRoutes);
router.use('/plans', planRoutes);
router.use('/activity', activityRoutes);

export default router;
