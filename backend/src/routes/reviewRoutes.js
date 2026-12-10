import { Router } from 'express';
import * as reviewController from '../controllers/reviewController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.post('/', reviewController.addReview);
router.get('/', reviewController.getAllReviews);
router.put('/:id', authenticateToken, reviewController.updateReview);
router.delete('/:id', reviewController.deleteReview);

export default router;
