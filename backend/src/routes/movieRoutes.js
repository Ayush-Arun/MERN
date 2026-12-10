import { Router } from 'express';
import * as movieController from '../controllers/movieController.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Specific routes first to prevent collision with /:id
router.get('/search', movieController.searchMovies);
router.get('/featured', movieController.getFeaturedMovies);
router.get('/decade', movieController.getDecadeMovies);
router.get('/now-playing', movieController.getNowPlaying);
router.get('/top-rated', movieController.getTopRated);
router.get('/browse', movieController.browseMovies);

// General list & detail
router.get('/', movieController.getAllMovies);
router.get('/:id', movieController.getMovie);
router.get('/:id/cast', movieController.getCast);
router.get('/:id/recommendations', movieController.getRecommendations);
router.get('/:id/reviews', movieController.getMovieReviews);

// Movie CRUD
router.post('/', authenticateToken, requireAdmin, movieController.createMovie);
router.put('/:id', authenticateToken, requireAdmin, movieController.updateMovie);
router.delete('/:id', authenticateToken, requireAdmin, movieController.deleteMovie);

export default router;
