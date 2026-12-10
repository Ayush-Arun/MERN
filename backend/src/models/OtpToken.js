import mongoose from 'mongoose';

const otpTokenSchema = new mongoose.Schema({
    email: { type: String, required: true, lowercase: true, index: true },
    otp: { type: String, required: true },
    purpose: { type: String, enum: ['REGISTER', 'RESET_PASSWORD'], default: 'REGISTER' },
    expiresAt: { type: Date, required: true, index: { expires: 0 } }
}, {
    timestamps: true
});

export const OtpToken = mongoose.model('OtpToken', otpTokenSchema);
