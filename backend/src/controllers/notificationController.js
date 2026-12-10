import { Notification } from '../models/Notification.js';

// GET /api/notifications
export const getUserNotifications = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
        const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
        return res.json(notifications);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// PUT /api/notifications/:id/read
export const markAsRead = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

        const numId = Number(req.params.id);
        const notif = await Notification.findOne({
            $or: [{ id: numId }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }]
        });

        if (!notif) return res.status(404).json({ message: 'Notification not found' });
        if (notif.userId !== req.user.id) return res.status(403).json({ message: 'Forbidden' });

        notif.isRead = true;
        await notif.save();
        return res.json({ message: 'Notification marked as read' });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};

// DELETE /api/notifications/:id
export const deleteNotification = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

        const numId = Number(req.params.id);
        const notif = await Notification.findOne({
            $or: [{ id: numId }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }]
        });

        if (!notif) return res.status(404).json({ message: 'Notification not found' });
        if (notif.userId !== req.user.id) return res.status(403).json({ message: 'Forbidden' });

        await Notification.deleteOne({ _id: notif._id });
        return res.json({ message: 'Notification deleted' });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};
