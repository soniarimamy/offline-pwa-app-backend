import { Router } from 'express';
import { messageController } from '../controllers/messageController';

const router = Router();

// GET /api/messages
router.get('/', messageController.getAllMessages);

// POST /api/messages
router.post('/', messageController.createMessage);

// DELETE /api/messages/:id
router.delete('/:id', messageController.deleteMessage);

// GET /api/messages/stats
router.get('/stats', messageController.getStats);

export default router;
