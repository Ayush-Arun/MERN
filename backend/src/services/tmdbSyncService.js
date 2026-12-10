import axios from 'axios';
import https from 'https';
import dns from 'dns';
import { Movie } from '../models/Movie.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

// CloudFront IPs for api.themoviedb.org that bypass local ISP DNS poisoning / blocks
const TMDB_CLOUDFRONT_IPS = [
    '13.224.245.92',
    '13.224.245.44',
    '13.224.245.47',
    '13.224.245.63'
];

const tmdbAgent = new https.Agent({
    keepAlive: true,
    lookup: (hostname, options, callback) => {
        if (typeof options === 'function') {
            callback = options;
            options = {};
        }
        if (hostname === 'api.themoviedb.org') {
            if (options && options.all) {
                return callback(null, TMDB_CLOUDFRONT_IPS.map(ip => ({ address: ip, family: 4 })));
            }
            const ip = TMDB_CLOUDFRONT_IPS[Math.floor(Math.random() * TMDB_CLOUDFRONT_IPS.length)];
            return callback(null, ip, 4);
        }
        dns.lookup(hostname, options, callback);
    }
});

// Create an Axios instance with resilient CloudFront lookup
const apiClient = axios.create({
    httpsAgent: tmdbAgent,
    timeout: 8000
});

const CONTENT_BLACKLIST = [
    'sex', 'nude', 'nudity', 'porn', 'erotica', 'adult movie', 'gay porn', 'lesbian porn', 'xxx', 'uwakizuma'
];

const getApiKey = () => process.env.TMDB_API_KEY || '';
const getBaseUrl = () => process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';
const getImageBase = () => process.env.TMDB_IMAGE_BASE || 'https://image.tmdb.org/t/p/w500';

const isContentInappropriate = (movieDto) => {
    const textToCheck = `${movieDto.title || ''} ${movieDto.overview || ''}`.toLowerCase();
    return CONTENT_BLACKLIST.some(badWord => textToCheck.includes(badWord));
};

export const syncAgeRating = async (tmdbId) => {
    try {
        const url = `${getBaseUrl()}/movie/${tmdbId}/release_dates?api_key=${getApiKey()}`;
        const res = await apiClient.get(url);
        const results = res.data?.results || [];

        // Check India first, then US
        const inRelease = results.find(r => r.iso_3166_1 === 'IN');
        if (inRelease && inRelease.release_dates?.length > 0) {
            const cert = inRelease.release_dates.find(d => d.certification)?.certification;
            if (cert) return cert;
        }

        const usRelease = results.find(r => r.iso_3166_1 === 'US');
        if (usRelease && usRelease.release_dates?.length > 0) {
            const cert = usRelease.release_dates.find(d => d.certification)?.certification;
            if (cert) return cert;
        }

        return 'UA';
    } catch {
        return 'UA';
    }
};

export const syncTrailers = async (tmdbId) => {
    try {
        const url = `${getBaseUrl()}/movie/${tmdbId}/videos?api_key=${getApiKey()}`;
        const res = await apiClient.get(url);
        const videos = res.data?.results || [];
        const trailer = videos.find(v => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser'));
        return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : '';
    } catch {
        return '';
    }
};

export const syncWatchProviders = async (tmdbId) => {
    try {
        const url = `${getBaseUrl()}/movie/${tmdbId}/watch/providers?api_key=${getApiKey()}`;
        const res = await apiClient.get(url);
        const inProviders = res.data?.results?.IN || res.data?.results?.US;
        if (!inProviders) return [];

        const streamList = inProviders.flatrate || inProviders.buy || inProviders.rent || [];
        return streamList.map(p => ({
            id: p.provider_id,
            name: p.provider_name,
            logoUrl: p.logo_path ? `${getImageBase()}${p.logo_path}` : '',
            logo_url: p.logo_path ? `${getImageBase()}${p.logo_path}` : '',
            streamingUrl: `https://google.com/search?q=${encodeURIComponent(p.provider_name)}`
        }));
    } catch {
        return [];
    }
};

export const syncCredits = async (tmdbId) => {
    try {
        const url = `${getBaseUrl()}/movie/${tmdbId}/credits?api_key=${getApiKey()}`;
        const res = await apiClient.get(url);
        const castList = res.data?.cast || [];

        return castList.slice(0, 12).map((c, idx) => ({
            id: c.id,
            person_name: c.name,
            name: c.name,
            character_name: c.character || 'Supporting Role',
            character_type: idx < 3 ? 'Lead' : 'Supporting',
            profile_photo_url: c.profile_path ? `${getImageBase()}${c.profile_path}` : '',
            screen_time_minutes: 0
        }));
    } catch {
        return [];
    }
};

export const syncMovieDetails = async (tmdbId) => {
    const apiKey = getApiKey();
    if (!apiKey) return null;

    try {
        const detailsUrl = `${getBaseUrl()}/movie/${tmdbId}?api_key=${apiKey}`;
        const { data: movieDto } = await apiClient.get(detailsUrl);
        if (!movieDto) return null;

        if (movieDto.adult || isContentInappropriate(movieDto)) {
            await Movie.findOneAndDelete({ tmdbId });
            return null;
        }

        if (!movieDto.poster_path) {
            return null;
        }

        let existingMovie = await Movie.findOne({ tmdbId });
        const isNew = !existingMovie;

        const ageCert = await syncAgeRating(tmdbId);
        const trailer = await syncTrailers(tmdbId);
        const ott = await syncWatchProviders(tmdbId);
        const cast = await syncCredits(tmdbId);

        const movieData = {
            tmdbId: movieDto.id,
            title: movieDto.title,
            originalLanguage: movieDto.original_language,
            releaseDate: movieDto.release_date || '',
            synopsis: movieDto.overview || '',
            posterUrl: `${getImageBase()}${movieDto.poster_path}`,
            trailerUrl: trailer,
            ageCertificate: ageCert,
            runtimeMinutes: movieDto.runtime || null,
            budget: movieDto.budget || 0,
            boxOffice: movieDto.revenue || 0,
            aggregateRating: movieDto.vote_average || 0,
            genres: (movieDto.genres || []).map(g => ({ id: g.id, name: g.name })),
            ottPlatforms: ott,
            cast: cast
        };

        if (existingMovie) {
            Object.assign(existingMovie, movieData);
            await existingMovie.save();
        } else {
            existingMovie = await Movie.create(movieData);
            // Broadcast notification to all registered users
            try {
                const users = await User.find({}, 'id');
                for (const u of users) {
                    await Notification.create({
                        userId: u.id,
                        message: `New Arrival: ${existingMovie.title} has entered the vault.`,
                        isRead: false
                    });
                }
            } catch (err) {
                // Ignore notification broadcast error
            }
        }

        return existingMovie;
    } catch (error) {
        console.error(`Failed to sync TMDB movie ${tmdbId}:`, error.message);
        return null;
    }
};

export const fetchAndSaveMovies = async (url) => {
    try {
        const res = await apiClient.get(url);
        const list = res.data?.results || [];
        for (const item of list) {
            await syncMovieDetails(item.id);
        }
    } catch (err) {
        console.error(`Error fetching from ${url}:`, err.message);
    }
};

export const searchAndIngest = async (query) => {
    try {
        const url = `${getBaseUrl()}/search/movie?api_key=${getApiKey()}&query=${encodeURIComponent(query)}&include_adult=false`;
        const res = await apiClient.get(url);
        const results = res.data?.results || [];
        const saved = [];
        for (const item of results.slice(0, 10)) {
            let existing = await Movie.findOne({
                $or: [
                    { tmdbId: item.id },
                    { title: new RegExp('^' + item.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i') }
                ]
            });
            if (existing) {
                saved.push(existing);
                continue;
            }
            const m = await syncMovieDetails(item.id);
            if (m) saved.push(m);
        }
        return saved;
    } catch (err) {
        console.error(`Error searching TMDB for "${query}":`, err.message);
        return [];
    }
};

export const syncCurrentYearMovies = async () => {
    const year = new Date().getFullYear();
    for (let page = 1; page <= 2; page++) {
        await fetchAndSaveMovies(`${getBaseUrl()}/discover/movie?api_key=${getApiKey()}&primary_release_year=${year}&sort_by=popularity.desc&include_adult=false&page=${page}`);
    }
};

export const syncNowPlayingMovies = async () => {
    await fetchAndSaveMovies(`${getBaseUrl()}/movie/now_playing?api_key=${getApiKey()}&language=en-US`);
    await fetchAndSaveMovies(`${getBaseUrl()}/movie/now_playing?api_key=${getApiKey()}&region=IN&language=en-US`);
};

export const syncHollywoodMovies = async () => {
    await fetchAndSaveMovies(`${getBaseUrl()}/discover/movie?api_key=${getApiKey()}&with_original_language=en&sort_by=popularity.desc&include_adult=false&vote_count.gte=1000`);
};

export const syncBollywoodMovies = async () => {
    await fetchAndSaveMovies(`${getBaseUrl()}/discover/movie?api_key=${getApiKey()}&with_original_language=hi&region=IN&sort_by=popularity.desc&include_adult=false&vote_count.gte=100`);
};

export const syncSouthIndianMovies = async () => {
    for (const lang of ['ta', 'te', 'ml', 'kn']) {
        await fetchAndSaveMovies(`${getBaseUrl()}/discover/movie?api_key=${getApiKey()}&with_original_language=${lang}&region=IN&sort_by=popularity.desc&include_adult=false&vote_count.gte=50`);
    }
};

export const syncDecadeMovies = async () => {
    const curYear = new Date().getFullYear();
    for (let yr = curYear - 10; yr <= curYear; yr++) {
        const minVotes = yr === curYear ? 30 : 500;
        await fetchAndSaveMovies(`${getBaseUrl()}/discover/movie?api_key=${getApiKey()}&primary_release_year=${yr}&sort_by=vote_average.desc&vote_count.gte=${minVotes}&include_adult=false`);
    }
};

export const cleanAdultMovies = async () => {
    for (const word of CONTENT_BLACKLIST) {
        await Movie.deleteMany({
            $or: [
                { title: { $regex: word, $options: 'i' } },
                { synopsis: { $regex: word, $options: 'i' } }
            ]
        });
    }
};
