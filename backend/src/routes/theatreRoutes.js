import { Router } from 'express';
import * as theatreController from '../controllers/theatreController.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/cities', theatreController.getCities);
router.get('/', theatreController.getTheatres);
router.post('/', authenticateToken, requireAdmin, theatreController.createTheatre);
router.put('/:id', authenticateToken, requireAdmin, theatreController.updateTheatre);
router.delete('/:id', authenticateToken, requireAdmin, theatreController.deleteTheatre);

export default router;
