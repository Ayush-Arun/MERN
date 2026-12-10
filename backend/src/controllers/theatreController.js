import { Theatre } from '../models/Theatre.js';

// GET /api/theatres/cities
export const getCities = async (req, res) => {
    try {
        const cities = await Theatre.distinct('city');
        return res.json(cities);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// GET /api/theatres (CRUD - READ)
export const getTheatres = async (req, res) => {
    try {
        const { city } = req.query;
        let query = {};
        if (city) query.city = new RegExp(`^${city}$`, 'i');

        const theatres = await Theatre.find(query).sort({ name: 1 });
        return res.json(theatres);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// POST /api/theatres (CRUD - CREATE)
export const createTheatre = async (req, res) => {
    try {
        const theatre = await Theatre.create(req.body);
        return res.status(201).json(theatre);
    } catch (err) {
        return res.status(400).json({ message: 'Failed to create theatre: ' + err.message });
    }
};

// PUT /api/theatres/:id (CRUD - UPDATE)
export const updateTheatre = async (req, res) => {
    try {
        const numId = Number(req.params.id);
        const theatre = await Theatre.findOne({ $or: [{ id: numId }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }] });
        if (!theatre) return res.status(404).json({ message: 'Theatre not found' });

        Object.assign(theatre, req.body);
        await theatre.save();
        return res.json(theatre);
    } catch (err) {
        return res.status(400).json({ message: 'Failed to update theatre: ' + err.message });
    }
};

// DELETE /api/theatres/:id (CRUD - DELETE)
export const deleteTheatre = async (req, res) => {
    try {
        const numId = Number(req.params.id);
        const theatre = await Theatre.findOne({ $or: [{ id: numId }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }] });
        if (!theatre) return res.status(404).json({ message: 'Theatre not found' });

        await Theatre.deleteOne({ _id: theatre._id });
        return res.json({ message: 'Theatre deleted successfully' });
    } catch (err) {
        return res.status(500).json({ message: 'Failed to delete theatre: ' + err.message });
    }
};
