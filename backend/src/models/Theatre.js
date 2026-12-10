import mongoose from 'mongoose';
import { getNextSequence } from './Counter.js';

const theatreSchema = new mongoose.Schema({
    id: { type: Number, unique: true },
    name: { type: String, required: true },
    city: { type: String, required: true, index: true },
    state: { type: String, default: '' },
    supportedFormats: { type: String, default: '2D, 3D' }
}, {
    timestamps: true,
    toJSON: {
        virtuals: true,
        transform: function (doc, ret) {
            ret.supported_formats = ret.supportedFormats;
            delete ret.__v;
            return ret;
        }
    }
});

theatreSchema.pre('save', async function (next) {
    if (this.isNew && !this.id) {
        this.id = await getNextSequence('theatreId');
    }
    next();
});

export const Theatre = mongoose.model('Theatre', theatreSchema);
