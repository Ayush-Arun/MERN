import mongoose from 'mongoose';
import { getNextSequence } from './Counter.js';

const userSchema = new mongoose.Schema({
    id: { type: Number, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    displayName: { type: String, default: '' },
    avatarUrl: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isVerified: { type: Boolean, default: false }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    toJSON: {
        virtuals: true,
        transform: function (doc, ret) {
            ret.display_name = ret.displayName;
            ret.avatar_url = ret.avatarUrl;
            ret.is_verified = ret.isVerified;
            delete ret.passwordHash;
            delete ret.__v;
            return ret;
        }
    }
});

userSchema.pre('save', async function (next) {
    if (this.isNew && !this.id) {
        this.id = await getNextSequence('userId');
    }
    next();
});

export const User = mongoose.model('User', userSchema);
