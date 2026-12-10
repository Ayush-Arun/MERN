import mongoose from 'mongoose';
import { getNextSequence } from './Counter.js';

const showtimeSchema = new mongoose.Schema({
    id: { type: Number, unique: true, sparse: true },
    movieId: { type: Number, required: true, index: true },
    theatreId: { type: Number, required: true, index: true },
    theatreName: { type: String, default: '' },
    movieTitle: { type: String, default: '' },
    posterUrl: { type: String, default: '' },
    city: { type: String, default: '', index: true },
    showDate: { type: String, required: true, index: true }, // YYYY-MM-DD
    showTime: { type: String, required: true }, // e.g. 10:00:00 or 10:00 AM
    screenNumber: { type: String, default: '1' },
    format: { type: String, default: '2D' },
    languageVersion: { type: String, default: 'English' },
    totalSeats: { type: Number, default: 150 },
    availableSeats: { type: Number, default: 150 }
}, {
    timestamps: true,
    toJSON: {
        virtuals: true,
        transform: function (doc, ret) {
            ret.movie_id = ret.movieId;
            ret.theatre_id = ret.theatreId;
            ret.theatre_name = ret.theatreName;
            ret.movie_title = ret.movieTitle;
            ret.poster_url = ret.posterUrl;
            ret.show_date = ret.showDate;
            ret.show_time = ret.showTime;
            ret.screen_number = ret.screenNumber;
            ret.language_version = ret.languageVersion;
            ret.total_seats = ret.totalSeats;
            ret.available_seats = ret.availableSeats;
            delete ret.__v;
            return ret;
        }
    }
});

showtimeSchema.pre('save', async function (next) {
    if (this.isNew && !this.id) {
        this.id = await getNextSequence('showtimeId');
    }
    next();
});

export const Showtime = mongoose.model('Showtime', showtimeSchema);
