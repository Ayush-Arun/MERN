import mongoose from 'mongoose';
import { getNextSequence } from './Counter.js';

const watchlistSchema = new mongoose.Schema({
    id: { type: Number, unique: true },
    movieId: { type: Number, required: true, index: true },
    title: { type: String, default: '' },
    posterUrl: { type: String, default: '' },
    userId: { type: Number, default: null, index: true },
    sessionId: { type: String, default: null, index: true },
    isWatched: { type: Boolean, default: false }
}, {
    timestamps: { createdAt: 'added_at', updatedAt: 'updated_at' },
    toJSON: {
        virtuals: true,
        transform: function (doc, ret) {
            ret.movie_id = ret.movieId;
            ret.poster_url = ret.posterUrl;
            ret.user_id = ret.userId;
            ret.session_id = ret.sessionId;
            ret.is_watched = ret.isWatched;
            delete ret.__v;
            return ret;
        }
    }
});

watchlistSchema.pre('save', async function (next) {
    if (this.isNew && !this.id) {
        this.id = await getNextSequence('watchlistId');
    }
    next();
});

export const Watchlist = mongoose.model('Watchlist', watchlistSchema);
