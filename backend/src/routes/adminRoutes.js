import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';

const router = Router();

router.post('/sync/current-year', adminController.syncCurrentYear);
router.post('/sync/now-playing', adminController.syncNowPlaying);
router.post('/sync/hollywood', adminController.syncHollywood);
router.post('/sync/decade', adminController.syncDecade);
router.post('/sync/bollywood', adminController.syncBollywood);
router.post('/sync/south-indian', adminController.syncSouthIndian);
router.post('/sync/movie/:tmdbId', adminController.syncMovie);
router.post('/clean-adult-movies', adminController.cleanAdultMovies);
router.get('/users', adminController.getUsers);

export default router;
