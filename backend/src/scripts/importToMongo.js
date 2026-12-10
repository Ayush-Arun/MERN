import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

import { Movie } from '../models/Movie.js';
import { Theatre } from '../models/Theatre.js';
import { Showtime } from '../models/Showtime.js';
import { Review } from '../models/Review.js';
import { User } from '../models/User.js';
import { Counter } from '../models/Counter.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cinevault';

async function importData() {
    try {
        console.log(`Connecting to MongoDB at ${MONGO_URI}...`);
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB successfully.');

        const dumpPath = path.join(__dirname, 'postgres_dump.json');
        if (!fs.existsSync(dumpPath)) {
            throw new Error(`Dump file not found at ${dumpPath}. Run dump_postgres.py first.`);
        }

        console.log('Reading postgres_dump.json...');
        const raw = fs.readFileSync(dumpPath, 'utf-8');
        const data = JSON.parse(raw);

        // 1. Clear existing collections
        console.log('Clearing existing collections...');
        await Promise.all([
            Movie.deleteMany({}),
            Theatre.deleteMany({}),
            Showtime.deleteMany({}),
            Review.deleteMany({}),
            User.deleteMany({}),
            Counter.deleteMany({})
        ]);

        // 2. Import Users
        console.log(`Importing ${data.users.length} users...`);
        const salt = await bcrypt.genSalt(10);
        const hashedDefaultPass = await bcrypt.hash('User@123', salt);
        const hashedAdminPass = await bcrypt.hash('Admin@123', salt);

        const userDocs = data.users.map(u => ({
            id: u.id,
            username: u.username,
            email: u.email,
            passwordHash: u.password && u.password.startsWith('$2') ? u.password : (u.role === 'admin' ? hashedAdminPass : hashedDefaultPass),
            displayName: u.username.toUpperCase(),
            role: u.role || 'user',
            isVerified: true
        }));

        // Ensure admin user exists
        if (!userDocs.some(u => u.email === 'admin@cinevault.io')) {
            userDocs.push({
                id: Math.max(0, ...userDocs.map(u => u.id || 0)) + 1,
                username: 'admin',
                email: 'admin@cinevault.io',
                passwordHash: hashedAdminPass,
                displayName: 'SYSTEM_ADMINISTRATOR',
                role: 'admin',
                isVerified: true
            });
        }
        await User.insertMany(userDocs);
        console.log(`Imported ${userDocs.length} users.`);

        // 3. Import Theatres
        console.log(`Importing ${data.theatres.length} theatres...`);
        await Theatre.insertMany(data.theatres);
        console.log(`Imported ${data.theatres.length} theatres.`);

        // 4. Import Movies
        console.log(`Importing ${data.movies.length} movies...`);
        // Process movies: ensure clean data and valid images
        const movieDocs = data.movies.map(m => {
            // Clean up cast profile photos if empty or relative
            const cleanedCast = (m.cast || []).map(c => {
                let photo = c.profile_photo_url || '';
                if (photo && !photo.startsWith('http')) {
                    photo = `https://image.tmdb.org/t/p/w500${photo}`;
                }
                return {
                    id: c.id || c.person_id,
                    person_name: c.person_name || c.name || 'Unknown Artist',
                    name: c.name || c.person_name || 'Unknown Artist',
                    character_name: c.character_name || 'Supporting',
                    character_type: c.character_type || 'Supporting',
                    profile_photo_url: photo,
                    screen_time_minutes: c.screen_time_minutes || 0
                };
            });

            let poster = m.posterUrl || '';
            if (poster && !poster.startsWith('http')) {
                poster = `https://image.tmdb.org/t/p/w500${poster}`;
            }

            return {
                id: m.id,
                tmdbId: m.tmdbId,
                title: m.title,
                originalLanguage: m.originalLanguage || 'en',
                releaseDate: m.releaseDate || '',
                synopsis: m.synopsis || '',
                posterUrl: poster,
                trailerUrl: m.trailerUrl || '',
                ageCertificate: m.ageCertificate || 'UA',
                status: m.status || 'Released',
                runtimeMinutes: m.runtimeMinutes,
                format: m.format || '2D',
                productionHouse: m.productionHouse || '',
                budget: m.budget || 0,
                boxOffice: m.boxOffice || 0,
                aggregateRating: m.aggregateRating || 0.0,
                isMasterpiece: m.isMasterpiece || false,
                genres: m.genres || [],
                ottPlatforms: m.ottPlatforms || [],
                cast: cleanedCast
            };
        });

        // Batch insert movies (chunks of 200)
        const CHUNK_SIZE = 200;
        for (let i = 0; i < movieDocs.length; i += CHUNK_SIZE) {
            const chunk = movieDocs.slice(i, i + CHUNK_SIZE);
            await Movie.insertMany(chunk, { ordered: false });
        }
        console.log(`Imported ${movieDocs.length} movies successfully.`);

        // 5. Import Reviews
        console.log(`Importing ${data.reviews.length} reviews...`);
        const userMap = new Map(userDocs.map(u => [u.id, u]));
        const reviewDocs = data.reviews.map(r => {
            const u = userMap.get(r.userId);
            return {
                id: r.id,
                movieId: r.movieId,
                userId: r.userId,
                user: {
                    username: u ? u.username : (r.username || 'AUDIENCE_ANON'),
                    displayName: u ? u.displayName : (r.username || 'AUDIENCE_ANON'),
                    avatarUrl: u ? u.avatarUrl : ''
                },
                rating: r.rating || 5,
                reviewTitle: r.reviewTitle || 'Review',
                reviewBody: r.reviewBody || '',
                sentiment: r.sentiment || (r.rating >= 8 ? 'POSITIVE' : (r.rating <= 4 ? 'NEGATIVE' : 'NEUTRAL')),
                createdAt: r.createdAt ? new Date(r.createdAt) : new Date()
            };
        });
        for (let i = 0; i < reviewDocs.length; i += CHUNK_SIZE) {
            const chunk = reviewDocs.slice(i, i + CHUNK_SIZE);
            await Review.insertMany(chunk, { ordered: false });
        }
        console.log(`Imported ${reviewDocs.length} reviews.`);

        // 6. Import Showtimes
        console.log(`Importing ${data.showtimes.length} showtimes...`);
        for (let i = 0; i < data.showtimes.length; i += CHUNK_SIZE) {
            const chunk = data.showtimes.slice(i, i + CHUNK_SIZE);
            await Showtime.insertMany(chunk, { ordered: false });
        }
        console.log(`Imported ${data.showtimes.length} showtimes.`);

        // 7. Initialize Sequences / Counters
        console.log('Initializing sequence counters...');
        const maxMovieId = Math.max(0, ...movieDocs.map(m => m.id || 0));
        const maxTheatreId = Math.max(0, ...data.theatres.map(t => t.id || 0));
        const maxShowtimeId = Math.max(0, ...data.showtimes.map(s => s.id || 0));
        const maxReviewId = Math.max(0, ...reviewDocs.map(r => r.id || 0));
        const maxUserId = Math.max(0, ...userDocs.map(u => u.id || 0));

        await Counter.insertMany([
            { _id: 'movieId', seq: maxMovieId },
            { _id: 'theatreId', seq: maxTheatreId },
            { _id: 'showtimeId', seq: maxShowtimeId },
            { _id: 'reviewId', seq: maxReviewId },
            { _id: 'userId', seq: maxUserId },
            { _id: 'notificationId', seq: 100 },
            { _id: 'watchlistId', seq: 100 }
        ]);

        // 8. Rebuild Indexes for Ultra-High Performance
        console.log('Rebuilding MongoDB indexes...');
        await Movie.collection.dropIndexes().catch(() => {});
        
        await Movie.collection.createIndex(
            {
                title: 'text',
                synopsis: 'text',
                'genres.name': 'text',
                'cast.name': 'text',
                'cast.character_name': 'text'
            },
            {
                weights: {
                    title: 10,
                    'cast.name': 5,
                    'genres.name': 4,
                    'cast.character_name': 3,
                    synopsis: 1
                },
                name: 'MovieTextIndex'
            }
        );
        await Movie.collection.createIndex({ id: 1 }, { unique: true });
        await Movie.collection.createIndex({ tmdbId: 1 }, { sparse: true });
        await Movie.collection.createIndex({ aggregateRating: -1 });
        await Movie.collection.createIndex({ releaseDate: -1 });
        await Movie.collection.createIndex({ 'genres.name': 1 });
        await Movie.collection.createIndex({ 'cast.id': 1 });
        await Movie.collection.createIndex({ posterUrl: 1 });

        console.log('========================================================');
        console.log('>>> COMPLETE POSTGRES -> MONGODB MIGRATION SUCCESS! <<<');
        console.log(`Movies:    ${await Movie.countDocuments()}`);
        console.log(`Theatres:  ${await Theatre.countDocuments()}`);
        console.log(`Showtimes: ${await Showtime.countDocuments()}`);
        console.log(`Reviews:   ${await Review.countDocuments()}`);
        console.log(`Users:     ${await User.countDocuments()}`);
        console.log('========================================================');

        process.exit(0);
    } catch (err) {
        console.error('Import failed with error:', err);
        process.exit(1);
    }
}

importData();
