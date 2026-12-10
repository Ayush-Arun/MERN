import mongoose from 'mongoose';
import { getNextSequence } from './Counter.js';

const notificationSchema = new mongoose.Schema({
    id: { type: Number, unique: true },
    userId: { type: Number, required: true, index: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
        virtuals: true,
        transform: function (doc, ret) {
            ret.user_id = ret.userId;
            ret.is_read = ret.isRead;
            delete ret.__v;
            return ret;
        }
    }
});

notificationSchema.pre('save', async function (next) {
    if (this.isNew && !this.id) {
        this.id = await getNextSequence('notificationId');
    }
    next();
});

export const Notification = mongoose.model('Notification', notificationSchema);
