import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { listTasks } from '../controllers/taskController.js';
import { createTask, updateTask, deleteTask, moveTask } from '../controllers/taskController.js';
import { listTasksParams, listTasksQuery, createTaskBody, updateTaskParams, updateTaskBody, moveTaskParams, moveTaskBody } from '../validators/task.js';

const router = Router();

router.get('/api/boards/:id/tasks', validate({ params: listTasksParams, query: listTasksQuery }), listTasks);
router.post('/api/tasks', validate({ body: createTaskBody }), createTask);
router.put('/api/tasks/:id', validate({ params: updateTaskParams, body: updateTaskBody }), updateTask);
router.delete('/api/tasks/:id', validate({ params: updateTaskParams }), deleteTask);
router.patch('/api/tasks/:id/move', validate({ params: moveTaskParams, body: moveTaskBody }), moveTask);

export default router;
