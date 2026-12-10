import { Movie } from '../models/Movie.js';
import { Review } from '../models/Review.js';
import { searchAndIngest } from '../services/tmdbSyncService.js';

// Base image filter: ensures movies returned have an actual image
const VALID_POSTER_FILTER = {
    posterUrl: { $regex: '^https?://', $options: 'i' }
};

// Normalizes common genre aliases
const normalizeGenreRegex = (genre) => {
    if (!genre) return null;
    const g = genre.trim().toLowerCase();
    if (g === 'sci-fi' || g === 'science fiction' || g === 'scifi') {
        return /^(Science Fiction|Sci-Fi)$/i;
    }
    if (g === 'romantic' || g === 'romance') {
        return /^(Romance|Romantic)$/i;
    }
    return new RegExp(`^${genre.trim()}$`, 'i');
};

// Common search alias and abbreviation expansions
const SEARCH_ALIASES = {
    'kgf': 'K.G.F',
    'k.g.f': 'K.G.F',
    'kgf 1': 'K.G.F: Chapter 1',
    'kgf 2': 'K.G.F: Chapter 2',
    'lotr': 'Lord of the Rings',
    'ddlj': 'Dilwale Dulhania Le Jayenge',
    'tdk': 'The Dark Knight',
    'dark knight': 'The Dark Knight',
    'spiderman': 'Spider-Man',
    'spider man': 'Spider-Man',
    'bahubali': 'Baahubali',
    'brahmastra': 'Brahmāstra',
    'wolf of wall street': 'The Wolf of Wall Street',
    'avatar': 'Avatar',
    'sholay': 'Sholay',
    'tumbbad': 'Tumbbad',
    'john wick': 'John Wick',
    'shawshank': 'The Shawshank Redemption',
    'godfather': 'The Godfather',
    'pulp fiction': 'Pulp Fiction',
    'fight club': 'Fight Club',
    'forrest gump': 'Forrest Gump',
    'matrix': 'The Matrix',
    'the matrix': 'The Matrix',
    'interstellar': 'Interstellar',
    'inception': 'Inception',
    'oppenheimer': 'Oppenheimer',
    'dune': 'Dune',
    'rrr': 'RRR',
    '3 idiots': '3 Idiots',
    'dangal': 'Dangal',
    'spirited away': 'Spirited Away',
    'parasite': 'Parasite',
    'django': 'Django Unchained'
};

const STOP_WORDS = new Set([
    'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
    'has', 'he', 'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the',
    'to', 'was', 'were', 'will', 'with', 'de', 'la', 'le', 'el', 'part', 'chapter'
]);

// Utility to deduplicate movies by title (keeps the highest-rated / most complete one)
const deduplicateByTitle = (movies) => {
    const seen = new Map();
    for (const m of movies) {
        const key = (m.title || '').trim().toLowerCase();
        if (!seen.has(key)) {
            seen.set(key, m);
        } else {
            const existing = seen.get(key);
            // If the new one has a higher rating or release date, replace it
            if ((m.aggregateRating || 0) > (existing.aggregateRating || 0)) {
                seen.set(key, m);
            }
        }
    }
    return Array.from(seen.values());
};

// Time-based deterministic dynamic rotation
// Shifts the order of candidate items based on time intervals (e.g. 6-hour or daily intervals)
// so the feed automatically changes with time and never stays stagnant!
const dynamicTimeRotate = (items, timeWindowHours = 6) => {
    if (!items || items.length <= 1) return items;
    const windowSeed = Math.floor(Date.now() / (1000 * 60 * 60 * timeWindowHours));
    const offset = windowSeed % items.length;
    return [...items.slice(offset), ...items.slice(0, offset)];
};

export const findMovieById = async (idParam) => {
    const numId = Number(idParam);
    if (!isNaN(numId)) {
        const byNumeric = await Movie.findOne({ $or: [{ id: numId }, { tmdbId: numId }] });
        if (byNumeric) return byNumeric;
    }
    if (typeof idParam === 'string' && idParam.match(/^[0-9a-fA-F]{24}$/)) {
        return await Movie.findById(idParam);
    }
    return null;
};

// GET /api/movies
export const getAllMovies = async (req, res) => {
    try {
        const movies = await Movie.find(VALID_POSTER_FILTER)
            .sort({ isMasterpiece: -1, aggregateRating: -1 })
            .limit(100);
        return res.json(deduplicateByTitle(movies));
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/:id
export const getMovie = async (req, res) => {
    try {
        const movie = await findMovieById(req.params.id);
        if (!movie) {
            return res.status(404).json({ message: 'Movie not found' });
        }
        return res.json(movie);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/search - Advanced Title-Focused Search with Live TMDB Discovery
export const searchMovies = async (req, res) => {
    try {
        const { q = '', genre } = req.query;
        let cleanQ = q.trim();

        // 1. If empty search, return curated masterpieces
        if (!cleanQ && !genre) {
            const movies = await Movie.find({ ...VALID_POSTER_FILTER, isMasterpiece: true })
                .sort({ aggregateRating: -1 })
                .limit(40);
            return res.json(deduplicateByTitle(movies));
        }

        const baseFilter = { ...VALID_POSTER_FILTER };
        if (genre) {
            baseFilter['genres.name'] = normalizeGenreRegex(genre);
        }

        // If only genre filter without query text
        if (!cleanQ && genre) {
            const results = await Movie.find(baseFilter)
                .sort({ isMasterpiece: -1, aggregateRating: -1, releaseDate: -1 })
                .limit(60);
            return res.json(deduplicateByTitle(results));
        }

        // Check search aliases (e.g. "kgf" -> "K.G.F", "lotr" -> "Lord of the Rings")
        const lowerRaw = cleanQ.toLowerCase();
        let aliasTarget = SEARCH_ALIASES[lowerRaw];

        // Clean query into significant keywords (excluding stop words)
        const rawWords = cleanQ.split(/\s+/).filter(w => w.length > 0);
        const significantWords = rawWords
            .map(w => w.replace(/[^a-zA-Z0-9]/g, ''))
            .filter(w => w.length > 1 && !STOP_WORDS.has(w.toLowerCase()));

        const escapedQ = cleanQ.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regexQ = new RegExp(escapedQ, 'i');

        // Search strictly by TITLE
        const tier1Conditions = [{ title: regexQ }];
        if (aliasTarget) {
            const escapedAlias = aliasTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            tier1Conditions.push({ title: new RegExp(escapedAlias, 'i') });
        }

        const tier1Matches = await Movie.find({ ...baseFilter, $or: tier1Conditions }).limit(60);

        // Keyword matches on significant words in Title
        let tier2Matches = [];
        if (significantWords.length > 0) {
            const andConditions = significantWords.map(w => ({ title: new RegExp(w, 'i') }));
            const allWordsMatches = await Movie.find({ ...baseFilter, $and: andConditions }).limit(60);

            const orConditions = significantWords.map(w => ({ title: new RegExp(w, 'i') }));
            const anyWordsMatches = await Movie.find({ ...baseFilter, $or: orConditions }).limit(60);
            tier2Matches = [...allWordsMatches, ...anyWordsMatches];
        }

        // Candidate pool
        const candidateMap = new Map();
        for (const m of [...tier1Matches, ...tier2Matches]) {
            candidateMap.set(m._id.toString(), m);
        }

        const cleanQuery = lowerRaw.replace(/^(the|a|an)\s+/i, '').replace(/[^a-z0-9]/g, ' ').trim();
        const aliasClean = aliasTarget ? aliasTarget.toLowerCase().replace(/^(the|a|an)\s+/i, '').replace(/[^a-z0-9]/g, ' ').trim() : null;

        // Check if an exact title match exists in local DB
        const hasExact = Array.from(candidateMap.values()).some(m => {
            const t = (m.title || '').trim().toLowerCase();
            const ct = t.replace(/^(the|a|an)\s+/i, '').replace(/[^a-z0-9]/g, ' ').trim();
            return t === lowerRaw || ct === cleanQuery || (aliasTarget && (t === aliasTarget.toLowerCase() || ct === aliasClean));
        });

        // If no exact match in local DB or fewer than 6 candidates, query TMDB live!
        if ((!hasExact || candidateMap.size < 6) && cleanQ.length >= 3) {
            try {
                const discovered = await Promise.race([
                    searchAndIngest(cleanQ),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000))
                ]);
                if (discovered && discovered.length > 0) {
                    for (const d of discovered) {
                        if (d.posterUrl && d.posterUrl.startsWith('http')) {
                            candidateMap.set(d._id.toString(), d);
                        }
                    }
                }
            } catch {
                // Continue gracefully with local results if TMDB times out
            }
        }

        const candidates = Array.from(candidateMap.values());

        // Relevance scoring focused strictly on title match precision
        const scored = candidates.map(m => {
            let score = 0;
            const mTitle = (m.title || '').trim().toLowerCase();
            const cleanTitle = mTitle.replace(/^(the|a|an)\s+/i, '').replace(/[^a-z0-9]/g, ' ').trim();

            // 1. Exact title match
            if (mTitle === lowerRaw || cleanTitle === cleanQuery) {
                score += 1000;
            } else if (aliasTarget && (mTitle === aliasTarget.toLowerCase() || cleanTitle === aliasClean)) {
                score += 1000;
            } else if (mTitle.startsWith(lowerRaw) || cleanTitle.startsWith(cleanQuery)) {
                score += 500;
            } else if (mTitle.includes(lowerRaw) || cleanTitle.includes(cleanQuery)) {
                score += 350;
            }

            // 2. Keyword matches in Title
            if (significantWords.length > 0) {
                let matchedKeywords = 0;
                for (const w of significantWords) {
                    const lw = w.toLowerCase();
                    if (mTitle.includes(lw)) {
                        score += 80;
                        matchedKeywords++;
                    }
                }
                if (matchedKeywords === significantWords.length) {
                    score += 250;
                }
            }

            // 3. Masterpiece bonus
            if (m.isMasterpiece) score += 50;

            // 4. Rating boost: up to 30 points
            score += (m.aggregateRating || 0) * 3;

            // 5. Penalty for long titles when query was specific and short
            if (mTitle.length > lowerRaw.length * 3 && !mTitle.includes(lowerRaw)) {
                score -= 40;
            }

            return { movie: m, score };
        });

        scored.sort((a, b) => b.score - a.score);
        let results = deduplicateByTitle(scored.map(s => s.movie));

        return res.json(results);
    } catch (err) {
        console.error('searchMovies error:', err);
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/featured - Recent high-rated releases with dynamic time rotation
export const getFeaturedMovies = async (req, res) => {
    try {
        const currentYear = new Date().getFullYear();
        const cutoffYear = (currentYear - 3).toString();

        let movies = await Movie.find({
            ...VALID_POSTER_FILTER,
            releaseDate: { $gte: cutoffYear },
            aggregateRating: { $gte: 7.0 }
        })
        .sort({ releaseDate: -1, aggregateRating: -1 })
        .limit(40);

        if (movies.length < 5) {
            movies = await Movie.find(VALID_POSTER_FILTER)
                .sort({ releaseDate: -1, aggregateRating: -1 })
                .limit(40);
        }

        const deduped = deduplicateByTitle(movies);
        // Dynamically rotate every 6 hours so featured banner changes automatically over time!
        const rotated = dynamicTimeRotate(deduped, 6);
        return res.json(rotated.slice(0, 20));
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/decade - Best films of the decade with dynamic daily rotation
export const getDecadeMovies = async (req, res) => {
    try {
        const currentYear = new Date().getFullYear();
        const startYear = (currentYear - 10).toString();
        const endYear = (currentYear - 1).toString();

        let movies = await Movie.find({
            ...VALID_POSTER_FILTER,
            releaseDate: { $gte: `${startYear}-01-01`, $lte: `${endYear}-12-31` },
            aggregateRating: { $gte: 7.8 }
        })
        .sort({ aggregateRating: -1 })
        .limit(40);

        if (movies.length < 5) {
            movies = await Movie.find({
                ...VALID_POSTER_FILTER,
                aggregateRating: { $gte: 7.5 }
            })
            .sort({ aggregateRating: -1 })
            .limit(40);
        }

        const deduped = deduplicateByTitle(movies);
        // Dynamically rotate every 12 hours
        const rotated = dynamicTimeRotate(deduped, 12);
        return res.json(rotated.slice(0, 25));
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/now-playing - Latest releases in theatres
export const getNowPlaying = async (req, res) => {
    try {
        const currentYear = (new Date().getFullYear() - 1).toString();
        let movies = await Movie.find({
            ...VALID_POSTER_FILTER,
            releaseDate: { $gte: `${currentYear}-01-01` }
        })
        .sort({ releaseDate: -1, aggregateRating: -1 })
        .limit(40);

        if (movies.length < 5) {
            movies = await Movie.find(VALID_POSTER_FILTER)
                .sort({ releaseDate: -1 })
                .limit(40);
        }

        const deduped = deduplicateByTitle(movies);
        // Dynamic time rotation so new titles rotate into view
        const rotated = dynamicTimeRotate(deduped, 8);
        return res.json(rotated.slice(0, 25));
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/top-rated - True All-Time Masterpieces (IMDb / Rotten Tomatoes / Criterion Legends)
export const getTopRated = async (req, res) => {
    try {
        // Exclusively query genuine certified masterpieces
        let movies = await Movie.find({
            ...VALID_POSTER_FILTER,
            isMasterpiece: true
        })
        .sort({ aggregateRating: -1 })
        .limit(60);

        if (movies.length === 0) {
            movies = await Movie.find({
                ...VALID_POSTER_FILTER,
                aggregateRating: { $gte: 8.3 }
            })
            .sort({ aggregateRating: -1 })
            .limit(60);
        }

        const deduped = deduplicateByTitle(movies);
        // Keep the top 3 all-time absolute giants at the very front (Shawshank, Godfather, Dark Knight)
        // and dynamically rotate the rest of the masterpieces every 12 hours so the carousel feels fresh and alive!
        const head = deduped.slice(0, 3);
        const restRotated = dynamicTimeRotate(deduped.slice(3), 12);
        const result = [...head, ...restRotated].slice(0, 30);

        return res.json(result);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/browse - Explore by genre & Critic Acclaim (The Void / Criticism)
export const browseMovies = async (req, res) => {
    try {
        const { genre, sort = 'acclaim', page = 1, limit = 100 } = req.query;
        let query = { ...VALID_POSTER_FILTER };

        if (genre) {
            query['genres.name'] = normalizeGenreRegex(genre);
        }

        let sortOption = { aggregateRating: -1, releaseDate: -1 };
        if (sort === 'acclaim') {
            // Strictly require genuine certified masterpieces
            query.isMasterpiece = true;
            sortOption = { aggregateRating: -1, releaseDate: -1 };
        } else if (sort === 'latest') {
            sortOption = { releaseDate: -1, aggregateRating: -1 };
        } else if (sort === 'rating') {
            sortOption = { aggregateRating: -1, isMasterpiece: -1 };
        }

        const skip = (Number(page) - 1) * Number(limit);
        let movies = await Movie.find(query)
            .sort(sortOption)
            .skip(skip > 0 ? skip : 0)
            .limit(Number(limit) || 120);

        // Fallback for acclaim if a specific niche genre has no tagged masterpieces yet
        if (sort === 'acclaim' && movies.length === 0) {
            delete query.isMasterpiece;
            query.aggregateRating = { $gte: 7.8 };
            movies = await Movie.find(query)
                .sort({ aggregateRating: -1 })
                .skip(skip > 0 ? skip : 0)
                .limit(Number(limit) || 120);
        }

        const deduped = deduplicateByTitle(movies);
        return res.json(deduped.slice(0, Number(limit) || 100));
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/:id/cast
export const getCast = async (req, res) => {
    try {
        const movie = await findMovieById(req.params.id);
        if (!movie) return res.status(404).json({ message: 'Movie not found' });
        
        const castList = (movie.cast || []).map(c => {
            let photo = c.profile_photo_url || c.profilePhotoUrl || c.profile_path || '';
            if (photo && !photo.startsWith('http')) {
                photo = `https://image.tmdb.org/t/p/w500${photo.startsWith('/') ? '' : '/'}${photo}`;
            }
            return {
                id: c.id || c.person_id,
                person_id: c.id || c.person_id,
                name: c.name || c.person_name || 'Cast Member',
                person_name: c.person_name || c.name || 'Cast Member',
                character_name: c.character_name || c.characterName || 'Supporting',
                character_type: c.character_type || 'Actor',
                profile_photo_url: photo,
                profilePhotoUrl: photo,
                screen_time_minutes: c.screen_time_minutes || 0
            };
        });

        return res.json(castList);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/:id/recommendations
export const getRecommendations = async (req, res) => {
    try {
        const movie = await findMovieById(req.params.id);
        if (!movie) return res.status(404).json({ message: 'Movie not found' });

        const genreNames = (movie.genres || []).map(g => g.name);
        const recs = await Movie.find({
            ...VALID_POSTER_FILTER,
            id: { $ne: movie.id },
            'genres.name': { $in: genreNames },
            aggregateRating: { $gte: 7.0 }
        })
        .sort({ isMasterpiece: -1, aggregateRating: -1 })
        .limit(10);

        return res.json(deduplicateByTitle(recs));
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/movies/:id/reviews
export const getMovieReviews = async (req, res) => {
    try {
        const movie = await findMovieById(req.params.id);
        if (!movie) return res.status(404).json({ message: 'Movie not found' });

        const reviews = await Review.find({ movieId: movie.id }).sort({ createdAt: -1 });
        return res.json(reviews);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// POST /api/movies - Manual Movie Creation
export const createMovie = async (req, res) => {
    try {
        const movie = await Movie.create(req.body);
        return res.status(201).json(movie);
    } catch (err) {
        return res.status(400).json({ message: 'Failed to create movie: ' + err.message });
    }
};

// PUT /api/movies/:id - Update Movie
export const updateMovie = async (req, res) => {
    try {
        const movie = await findMovieById(req.params.id);
        if (!movie) return res.status(404).json({ message: 'Movie not found' });

        Object.assign(movie, req.body);
        await movie.save();
        return res.json(movie);
    } catch (err) {
        return res.status(400).json({ message: 'Failed to update movie: ' + err.message });
    }
};

// DELETE /api/movies/:id - Delete Movie
export const deleteMovie = async (req, res) => {
    try {
        const movie = await findMovieById(req.params.id);
        if (!movie) return res.status(404).json({ message: 'Movie not found' });

        await Movie.deleteOne({ _id: movie._id });
        await Review.deleteMany({ movieId: movie.id });
        return res.json({ message: 'Movie deleted successfully' });
    } catch (err) {
        return res.status(500).json({ message: 'Failed to delete movie: ' + err.message });
    }
};
