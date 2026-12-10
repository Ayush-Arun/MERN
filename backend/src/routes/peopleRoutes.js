import { Router } from 'express';
import { Movie } from '../models/Movie.js';

const router = Router();

// GET /api/people/:id
router.get('/:id', async (req, res) => {
    try {
        const numId = Number(req.params.id);
        const movies = await Movie.find({ 'cast.id': numId });
        let person = null;
        for (const m of movies) {
            const found = (m.cast || []).find(c => c.id === numId);
            if (found) {
                person = {
                    id: found.id,
                    name: found.name || found.person_name,
                    profile_photo_url: found.profile_photo_url
                };
                break;
            }
        }

        if (!person) {
            return res.status(404).json({ message: 'Person not found' });
        }

        const filmography = movies.map(m => ({
            movie_id: m.id,
            title: m.title,
            poster_url: m.posterUrl,
            release_date: m.releaseDate
        }));

        person.filmography = filmography;
        return res.json(person);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
});

// GET /api/people/:id/costar-network
router.get('/:id/costar-network', async (req, res) => {
    try {
        const numId = Number(req.params.id);
        const movies = await Movie.find({ 'cast.id': numId });
        const costarsMap = new Map();

        for (const m of movies) {
            for (const c of m.cast || []) {
                if (c.id !== numId) {
                    if (!costarsMap.has(c.id)) {
                        costarsMap.set(c.id, {
                            id: c.id,
                            name: c.name || c.person_name,
                            profile_photo_url: c.profile_photo_url,
                            shared_movies: 1
                        });
                    } else {
                        costarsMap.get(c.id).shared_movies += 1;
                    }
                }
            }
        }

        return res.json(Array.from(costarsMap.values()));
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
});

export default router;
