import mongoose from 'mongoose';
import { getNextSequence } from './Counter.js';

const reviewSchema = new mongoose.Schema({
    id: { type: Number, unique: true },
    movieId: { type: Number, required: true, index: true },
    userId: { type: Number, default: null, index: true },
    user: {
        username: String,
        displayName: String,
        avatarUrl: String
    },
    sessionId: { type: String, default: null, index: true },
    rating: { type: Number, required: true, min: 1, max: 10 },
    reviewTitle: { type: String, default: '' },
    reviewBody: { type: String, default: '' },
    sentiment: { type: String, default: 'NEUTRAL' },
    helpfulVotes: { type: Number, default: 0 },
    isReported: { type: Boolean, default: false }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
        virtuals: true,
        transform: function (doc, ret) {
            ret.movie_id = ret.movieId;
            ret.user_id = ret.userId;
            ret.session_id = ret.sessionId;
            ret.review_title = ret.reviewTitle;
            ret.review_body = ret.reviewBody;
            ret.helpful_votes = ret.helpfulVotes;
            ret.is_reported = ret.isReported;
            delete ret.__v;
            return ret;
        }
    }
});

reviewSchema.pre('save', async function (next) {
    if (this.isNew && !this.id) {
        this.id = await getNextSequence('reviewId');
    }
    if (this.rating >= 8) this.sentiment = 'POSITIVE';
    else if (this.rating <= 4) this.sentiment = 'NEGATIVE';
    else this.sentiment = 'NEUTRAL';
    next();
});

export const Review = mongoose.model('Review', reviewSchema);
