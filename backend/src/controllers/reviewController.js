import { Review } from '../models/Review.js';
import { Movie } from '../models/Movie.js';
import { User } from '../models/User.js';

const recalculateMovieRating = async (movieId) => {
    try {
        const reviews = await Review.find({ movieId });
        if (reviews.length > 0) {
            const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
            await Movie.findOneAndUpdate(
                { $or: [{ id: movieId }, { tmdbId: movieId }] },
                { aggregateRating: Math.round(avg * 10) / 10 }
            );
        }
    } catch (err) {
        console.error('Error recalculating movie rating:', err.message);
    }
};

// POST /api/reviews (CRUD - CREATE)
export const addReview = async (req, res) => {
    try {
        const { movieId, rating, reviewTitle, reviewBody, userId, sessionId } = req.body;

        if (!movieId || !rating) {
            return res.status(400).json({ message: 'Movie ID and rating are required' });
        }

        let userDetails = null;
        if (userId) {
            const u = await User.findOne({ id: userId });
            if (u) {
                userDetails = {
                    username: u.username,
                    displayName: u.displayName,
                    avatarUrl: u.avatarUrl
                };
            }
        }

        const review = await Review.create({
            movieId: Number(movieId),
            rating: Number(rating),
            reviewTitle: reviewTitle || '',
            reviewBody: reviewBody || '',
            userId: userId ? Number(userId) : null,
            user: userDetails,
            sessionId: sessionId || null
        });

        await recalculateMovieRating(Number(movieId));

        return res.status(200).json(review);
    } catch (err) {
        return res.status(400).json({ message: 'Failed to add review: ' + err.message });
    }
};

// GET /api/reviews (CRUD - READ ALL)
export const getAllReviews = async (req, res) => {
    try {
        const { movieId, userId } = req.query;
        let query = {};
        if (movieId) query.movieId = Number(movieId);
        if (userId) query.userId = Number(userId);

        const reviews = await Review.find(query).sort({ createdAt: -1 });
        return res.json(reviews);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// PUT /api/reviews/:id (CRUD - UPDATE)
export const updateReview = async (req, res) => {
    try {
        const numId = Number(req.params.id);
        const review = await Review.findOne({ $or: [{ id: numId }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }] });
        if (!review) return res.status(404).json({ message: 'Review not found' });

        if (req.body.rating) review.rating = Number(req.body.rating);
        if (req.body.reviewTitle !== undefined) review.reviewTitle = req.body.reviewTitle;
        if (req.body.reviewBody !== undefined) review.reviewBody = req.body.reviewBody;

        await review.save();
        await recalculateMovieRating(review.movieId);

        return res.json(review);
    } catch (err) {
        return res.status(400).json({ message: 'Failed to update review: ' + err.message });
    }
};

// DELETE /api/reviews/:id (CRUD - DELETE)
export const deleteReview = async (req, res) => {
    try {
        const numId = Number(req.params.id);
        const review = await Review.findOne({ $or: [{ id: numId }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }] });
        if (!review) return res.status(404).json({ message: 'Review not found' });

        const movieId = review.movieId;
        await Review.deleteOne({ _id: review._id });
        await recalculateMovieRating(movieId);

        return res.status(200).json({ message: 'Review deleted successfully' });
    } catch (err) {
        return res.status(500).json({ message: 'Failed to delete review: ' + err.message });
    }
};
