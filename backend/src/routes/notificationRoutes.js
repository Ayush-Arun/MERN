import { Router } from 'express';
import * as notifController from '../controllers/notificationController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, notifController.getUserNotifications);
router.put('/:id/read', authenticateToken, notifController.markAsRead);
router.delete('/:id', authenticateToken, notifController.deleteNotification);

export default router;
