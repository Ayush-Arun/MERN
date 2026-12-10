import { Showtime } from '../models/Showtime.js';

// GET /api/showtimes (CRUD - READ)
export const getShowtimes = async (req, res) => {
    try {
        const { movieId, city, date } = req.query;
        let query = {};

        if (movieId) query.movieId = Number(movieId);
        if (city) query.city = new RegExp(`^${city}$`, 'i');
        if (date) query.showDate = date;

        const showtimes = await Showtime.find(query).sort({ showTime: 1 });
        return res.json(showtimes);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// POST /api/showtimes/book
export const bookSeats = async (req, res) => {
    try {
        const { showtimeId, seats } = req.body;
        if (!showtimeId || !seats) {
            return res.status(400).json({ message: 'Showtime ID and seat count required' });
        }

        const numId = Number(showtimeId);
        const showtime = await Showtime.findOne({
            $or: [{ id: numId }, { _id: String(showtimeId).match(/^[0-9a-fA-F]{24}$/) ? showtimeId : null }]
        });

        if (!showtime) {
            return res.status(404).json({ message: 'Showtime not found' });
        }

        if (showtime.availableSeats < Number(seats)) {
            return res.status(400).json({ message: 'Not enough available seats' });
        }

        showtime.availableSeats -= Number(seats);
        await showtime.save();

        return res.status(200).json({ message: 'Booking successful', remainingSeats: showtime.availableSeats });
    } catch (err) {
        return res.status(400).json({ message: 'Booking failed: ' + err.message });
    }
};

// POST /api/showtimes (CRUD - CREATE)
export const createShowtime = async (req, res) => {
    try {
        const showtime = await Showtime.create(req.body);
        return res.status(201).json(showtime);
    } catch (err) {
        return res.status(400).json({ message: 'Failed to create showtime: ' + err.message });
    }
};

// PUT /api/showtimes/:id (CRUD - UPDATE)
export const updateShowtime = async (req, res) => {
    try {
        const numId = Number(req.params.id);
        const showtime = await Showtime.findOne({
            $or: [{ id: numId }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }]
        });
        if (!showtime) return res.status(404).json({ message: 'Showtime not found' });

        Object.assign(showtime, req.body);
        await showtime.save();
        return res.json(showtime);
    } catch (err) {
        return res.status(400).json({ message: 'Failed to update showtime: ' + err.message });
    }
};

// DELETE /api/showtimes/:id (CRUD - DELETE)
export const deleteShowtime = async (req, res) => {
    try {
        const numId = Number(req.params.id);
        const showtime = await Showtime.findOne({
            $or: [{ id: numId }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }]
        });
        if (!showtime) return res.status(404).json({ message: 'Showtime not found' });

        await Showtime.deleteOne({ _id: showtime._id });
        return res.json({ message: 'Showtime deleted successfully' });
    } catch (err) {
        return res.status(500).json({ message: 'Failed to delete showtime: ' + err.message });
    }
};
