import { User } from '../models/User.js';
import * as tmdbService from '../services/tmdbSyncService.js';

// POST /api/admin/sync/current-year
export const syncCurrentYear = async (req, res) => {
    tmdbService.syncCurrentYearMovies().catch(console.error);
    return res.send('Current year movie sync started in background.');
};

// POST /api/admin/sync/now-playing
export const syncNowPlaying = async (req, res) => {
    tmdbService.syncNowPlayingMovies().catch(console.error);
    return res.send('Now playing movie sync started in background.');
};

// POST /api/admin/sync/hollywood
export const syncHollywood = async (req, res) => {
    tmdbService.syncHollywoodMovies().catch(console.error);
    return res.send('Hollywood sync started in background.');
};

// POST /api/admin/sync/decade
export const syncDecade = async (req, res) => {
    tmdbService.syncDecadeMovies().catch(console.error);
    return res.send('Decade movie sync started in background.');
};

// POST /api/admin/sync/bollywood
export const syncBollywood = async (req, res) => {
    tmdbService.syncBollywoodMovies().catch(console.error);
    return res.send('Bollywood sync triggered.');
};

// POST /api/admin/sync/south-indian
export const syncSouthIndian = async (req, res) => {
    tmdbService.syncSouthIndianMovies().catch(console.error);
    return res.send('South Indian sync triggered.');
};

// POST /api/admin/sync/movie/:tmdbId
export const syncMovie = async (req, res) => {
    try {
        const { tmdbId } = req.params;
        await tmdbService.syncMovieDetails(Number(tmdbId));
        return res.send('Movie sync triggered.');
    } catch (err) {
        return res.status(500).send('Movie sync failed: ' + err.message);
    }
};

// POST /api/admin/clean-adult-movies
export const cleanAdultMovies = async (req, res) => {
    tmdbService.cleanAdultMovies().catch(console.error);
    return res.send('Adult movies cleanup started in background.');
};

// GET /api/admin/users
export const getUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        return res.json(users);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};
