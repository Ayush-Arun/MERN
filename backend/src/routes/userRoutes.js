import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.put('/me/settings', authenticateToken, userController.updateSettings);
router.get('/', authenticateToken, requireAdmin, userController.getAllUsers);
router.delete('/:id', authenticateToken, requireAdmin, userController.deleteUser);

export default router;
