import { Watchlist } from '../models/Watchlist.js';
import { Movie } from '../models/Movie.js';

// GET /api/watchlist (CRUD - READ)
export const getWatchlist = async (req, res) => {
    try {
        const { userId, sessionId } = req.query;
        let query = {};

        if (userId) {
            query.userId = Number(userId);
        } else if (sessionId) {
            query.sessionId = sessionId;
        } else {
            return res.status(400).json({ message: 'User ID or Session ID required' });
        }

        const items = await Watchlist.find(query).sort({ added_at: -1 });
        return res.json(items);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/watchlist/check
export const checkInWatchlist = async (req, res) => {
    try {
        const { movieId, userId, sessionId } = req.query;
        if (!movieId) return res.status(400).json({ message: 'Movie ID required' });

        const numMovieId = Number(movieId);
        let query = { movieId: numMovieId };

        if (userId && sessionId) {
            query.$or = [{ userId: Number(userId) }, { sessionId: sessionId }];
        } else if (userId) {
            query.userId = Number(userId);
        } else if (sessionId) {
            query.sessionId = sessionId;
        } else {
            return res.status(400).json({ message: 'User ID or Session ID required' });
        }

        const count = await Watchlist.countDocuments(query);
        return res.json(count > 0);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// POST /api/watchlist (CRUD - CREATE)
export const addToWatchlist = async (req, res) => {
    try {
        const { movieId, userId, sessionId } = req.body;
        if (!movieId) return res.status(400).json({ message: 'Movie ID required' });
        if (!userId && !sessionId) {
            return res.status(400).json({ message: 'User or Session ID required' });
        }

        const numMovieId = Number(movieId);

        // Check if already in watchlist
        let existing = null;
        if (userId) {
            if (sessionId) {
                // Clean up any stale guest entry for this movie and session
                await Watchlist.deleteMany({ movieId: numMovieId, sessionId: sessionId, userId: null });
            }
            existing = await Watchlist.findOne({ movieId: numMovieId, userId: Number(userId) });
        } else if (sessionId) {
            existing = await Watchlist.findOne({ movieId: numMovieId, sessionId: sessionId });
        }

        if (existing) {
            return res.status(200).json({ message: 'Already in watchlist' });
        }

        // Fetch movie metadata to embed poster_url and title
        const movie = await Movie.findOne({ $or: [{ id: numMovieId }, { tmdbId: numMovieId }] });

        const item = await Watchlist.create({
            movieId: numMovieId,
            userId: userId ? Number(userId) : null,
            sessionId: sessionId || null,
            title: movie ? movie.title : '',
            posterUrl: movie ? movie.posterUrl : ''
        });

        return res.status(200).json(item);
    } catch (err) {
        return res.status(400).json({ message: 'Failed to add to watchlist: ' + err.message });
    }
};

// DELETE /api/watchlist/:id (CRUD - DELETE)
export const removeFromWatchlist = async (req, res) => {
    try {
        const idParam = req.params.id;
        const numId = Number(idParam);
        
        let deleted = null;
        if (!isNaN(numId)) {
            deleted = await Watchlist.findOneAndDelete({ id: numId });
        }
        if (!deleted && idParam.match(/^[0-9a-fA-F]{24}$/)) {
            deleted = await Watchlist.findByIdAndDelete(idParam);
        }

        return res.status(200).json({ message: 'Removed from watchlist' });
    } catch (err) {
        return res.status(500).json({ message: 'Failed to remove from watchlist: ' + err.message });
    }
};
