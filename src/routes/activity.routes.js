import { Router } from 'express';
import auth from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { listActivityQuerySchema } from '../schemas/activity.schema.js';
import { list } from '../controllers/activity.controller.js';

const router = Router();
router.use(auth);

router.get('/', validate(listActivityQuerySchema, 'query'), list);

export default router;
