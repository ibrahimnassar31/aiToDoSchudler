import { Router } from 'express';
import auth from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { listPlansQuerySchema } from '../schemas/plan.schema.js';
import { list, get } from '../controllers/plan.controller.js';

const router = Router();
router.use(auth);

router.get('/', validate(listPlansQuerySchema, 'query'), list);
router.get('/:id', get);

export default router;
