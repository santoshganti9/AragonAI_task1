import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { createBoardBody, updateBoardBody, updateBoardParams } from '../validators/board.js';
import { listBoards, createBoard, updateBoard, deleteBoard } from '../controllers/boardController.js';

const router = Router();

router.get('/api/boards', listBoards);
router.post('/api/boards', validate({ body: createBoardBody }), createBoard);
router.put('/api/boards/:id', validate({ params: updateBoardParams, body: updateBoardBody }), updateBoard);
router.delete('/api/boards/:id', validate({ params: updateBoardParams }), deleteBoard);

export default router;
