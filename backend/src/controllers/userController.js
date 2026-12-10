import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

// PUT /api/users/me/settings
export const updateSettings = async (req, res) => {
    try {
        const user = req.user;
        if (!user) return res.status(401).json({ message: 'Unauthorized' });

        const { displayName, avatarUrl, currentPassword, newPassword } = req.body;

        if (displayName && displayName.trim()) {
            user.displayName = displayName.trim();
        }

        if (avatarUrl !== undefined) {
            user.avatarUrl = avatarUrl;
        }

        if (newPassword && newPassword.trim()) {
            if (!currentPassword) {
                return res.status(400).json({ message: 'Current password is required to change password' });
            }
            const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
            if (!isMatch) {
                return res.status(400).json({ message: 'Invalid current password' });
            }
            user.passwordHash = await bcrypt.hash(newPassword, 10);
        }

        await user.save();
        return res.json(user.toJSON());
    } catch (err) {
        return res.status(500).json({ message: 'Failed to update settings: ' + err.message });
    }
};

// GET /api/users (Admin CRUD - READ ALL)
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        return res.json(users);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// DELETE /api/users/:id (Admin CRUD - DELETE)
export const deleteUser = async (req, res) => {
    try {
        const numId = Number(req.params.id);
        const user = await User.findOne({
            $or: [{ id: numId }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }]
        });
        if (!user) return res.status(404).json({ message: 'User not found' });

        await User.deleteOne({ _id: user._id });
        return res.json({ message: 'User deleted successfully' });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};
