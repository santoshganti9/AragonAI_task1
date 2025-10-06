import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { createColumnBody, createColumnParams, updateColumnBody, updateColumnParams } from '../validators/column.js';
import { createColumn, updateColumn, deleteColumn } from '../controllers/columnController.js';

const router = Router();

router.post('/api/boards/:id/columns', validate({ params: createColumnParams, body: createColumnBody }), createColumn);
router.put('/api/columns/:id', validate({ params: updateColumnParams, body: updateColumnBody }), updateColumn);
router.delete('/api/columns/:id', validate({ params: updateColumnParams }), deleteColumn);

export default router;
