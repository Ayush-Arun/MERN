import { Router } from 'express';
import * as showtimeController from '../controllers/showtimeController.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', showtimeController.getShowtimes);
router.post('/book', showtimeController.bookSeats);
router.post('/', authenticateToken, requireAdmin, showtimeController.createShowtime);
router.put('/:id', authenticateToken, requireAdmin, showtimeController.updateShowtime);
router.delete('/:id', authenticateToken, requireAdmin, showtimeController.deleteShowtime);

export default router;
