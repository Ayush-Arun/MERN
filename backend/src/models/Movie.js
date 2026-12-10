import mongoose from 'mongoose';
import { getNextSequence } from './Counter.js';

const movieSchema = new mongoose.Schema({
    id: { type: Number, unique: true },
    tmdbId: { type: Number, unique: true, sparse: true },
    title: { type: String, required: true, trim: true },
    originalLanguage: { type: String, default: 'en' },
    releaseDate: { type: String, default: '' },
    synopsis: { type: String, default: '' },
    posterUrl: { type: String, default: '' },
    trailerUrl: { type: String, default: '' },
    ageCertificate: { type: String, default: 'UA' },
    status: { type: String, default: 'Released' },
    runtimeMinutes: { type: Number, default: null },
    format: { type: String, default: '2D' },
    productionHouse: { type: String, default: '' },
    budget: { type: Number, default: 0 },
    boxOffice: { type: Number, default: 0 },
    aggregateRating: { type: Number, default: 0.0 },
    isMasterpiece: { type: Boolean, default: false },
    genres: [{
        id: Number,
        name: String
    }],
    ottPlatforms: [{
        id: Number,
        name: String,
        logoUrl: String,
        logo_url: String,
        streamingUrl: String,
        available_from: String
    }],
    cast: [{
        id: Number,
        person_name: String,
        name: String,
        character_name: String,
        character_type: String,
        profile_photo_url: String,
        screen_time_minutes: Number
    }]
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
        virtuals: true,
        transform: function (doc, ret) {
            ret.tmdb_id = ret.tmdbId;
            ret.original_language = ret.originalLanguage;
            ret.release_date = ret.releaseDate;
            ret.poster_url = ret.posterUrl;
            ret.trailer_url = ret.trailerUrl;
            ret.age_certificate = ret.ageCertificate;
            ret.runtime_minutes = ret.runtimeMinutes;
            ret.production_house = ret.productionHouse;
            ret.box_office = ret.boxOffice;
            ret.aggregate_rating = ret.aggregateRating;
            ret.is_masterpiece = ret.isMasterpiece;
            ret.ott_platforms = ret.ottPlatforms;
            delete ret.__v;
            return ret;
        }
    }
});

// Full text index on title and synopsis for high-speed search
movieSchema.index({ title: 'text', synopsis: 'text' });
movieSchema.index({ aggregateRating: -1 });
movieSchema.index({ releaseDate: -1 });

movieSchema.pre('save', async function (next) {
    if (this.isNew && !this.id) {
        this.id = await getNextSequence('movieId');
    }
    next();
});

export const Movie = mongoose.model('Movie', movieSchema);
