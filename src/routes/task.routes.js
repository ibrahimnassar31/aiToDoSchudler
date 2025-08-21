import { Router } from 'express';
import auth from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createTaskSchema, updateTaskSchema, listTasksQuerySchema } from '../schemas/task.schema.js';
import { list, get, create, update, remove } from '../controllers/task.controller.js';

const router = Router();

router.use(auth);

router.get('/', validate(listTasksQuerySchema, 'query'), list);
router.get('/:id', get);
router.post('/', validate(createTaskSchema), create);
router.patch('/:id', validate(updateTaskSchema), update);
router.delete('/:id', remove);

export default router;
