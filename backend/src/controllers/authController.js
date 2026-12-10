import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { OtpToken } from '../models/OtpToken.js';
import { Watchlist } from '../models/Watchlist.js';
import { sendOtp } from '../services/emailService.js';

const getAccessSecret = () => process.env.JWT_ACCESS_SECRET || 'Zl9a7Qp2w3XkGk6jQ8F0Fh5QbFzU9o4t3a6vZqP1WmE=';
const getRefreshSecret = () => process.env.JWT_REFRESH_SECRET || 'Yp4rT2n9e8LqV6sJ3uXc5B7kM0hD1fWzR8tN4aC9sEo=';

const generateTokens = (user) => {
    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = jwt.sign(payload, getAccessSecret(), { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' });
    const refreshToken = jwt.sign(payload, getRefreshSecret(), { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' });
    return { accessToken, refreshToken };
};

const mergeGuestToUser = async (sessionId, userId) => {
    if (!sessionId || !userId) return;
    try {
        await Watchlist.updateMany(
            { sessionId: sessionId, userId: null },
            { $set: { userId: userId } }
        );
    } catch (err) {
        console.error('Guest merge failed:', err.message);
    }
};

export const register = async (req, res) => {
    try {
        const { email, username, password, displayName, sessionId } = req.body;

        if (!email || !password || !username) {
            return res.status(400).json({ message: 'Email, username, and password are required' });
        }

        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(400).json({ message: 'Email is already taken!' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({
            email,
            username,
            passwordHash,
            displayName: displayName || username,
            role: 'user',
            isVerified: false
        });

        if (sessionId) {
            await mergeGuestToUser(sessionId, user.id);
        }

        // Generate 6 digit OTP
        const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await OtpToken.deleteMany({ email: user.email, purpose: 'REGISTER' });
        await OtpToken.create({
            email: user.email,
            otp: otpValue,
            purpose: 'REGISTER',
            expiresAt
        });

        await sendOtp(user.email, otpValue, 'REGISTER');

        return res.status(200).json({ message: 'OTP sent to email for verification.' });
    } catch (err) {
        return res.status(500).json({ message: 'Registration failed: ' + err.message });
    }
};

export const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const record = await OtpToken.findOne({ email: email.toLowerCase(), otp, purpose: 'REGISTER' });
        if (!record || record.expiresAt < new Date()) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.isVerified = true;
        await user.save();
        await OtpToken.deleteOne({ _id: record._id });

        return res.status(200).json({ message: 'Account verified successfully!' });
    } catch (err) {
        return res.status(500).json({ message: 'Verification error: ' + err.message });
    }
};

export const resendOtp = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await OtpToken.deleteMany({ email: user.email, purpose: 'REGISTER' });
        await OtpToken.create({ email: user.email, otp: otpValue, purpose: 'REGISTER', expiresAt });
        await sendOtp(user.email, otpValue, 'REGISTER');

        return res.status(200).json({ message: 'OTP resent successfully.' });
    } catch (err) {
        return res.status(500).json({ message: 'Resend failed: ' + err.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password, session_id } = req.body;
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (!user.isVerified) {
            return res.status(403).json({ message: 'Please verify your email address before logging in' });
        }

        if (session_id) {
            await mergeGuestToUser(session_id, user.id);
        }

        const { accessToken, refreshToken } = generateTokens(user);

        return res.status(200).json({
            access_token: accessToken,
            refresh_token: refreshToken,
            user: user.toJSON()
        });
    } catch (err) {
        return res.status(500).json({ message: 'Login failed: ' + err.message });
    }
};

export const refresh = async (req, res) => {
    try {
        const { refresh_token } = req.body;
        if (!refresh_token) {
            return res.status(400).json({ message: 'Refresh token required' });
        }

        const decoded = jwt.verify(refresh_token, getRefreshSecret());
        const user = await User.findOne({ email: decoded.email });
        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }

        const { accessToken, refreshToken: newRefresh } = generateTokens(user);
        return res.status(200).json({
            access_token: accessToken,
            refresh_token: newRefresh
        });
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired refresh token' });
    }
};

export const logout = (req, res) => {
    return res.status(200).json({ message: 'Logged out successfully' });
};

export const getMe = (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
    }
    return res.status(200).json(req.user.toJSON());
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const otpValue = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await OtpToken.deleteMany({ email: user.email, purpose: 'RESET_PASSWORD' });
        await OtpToken.create({ email: user.email, otp: otpValue, purpose: 'RESET_PASSWORD', expiresAt });
        await sendOtp(user.email, otpValue, 'RESET_PASSWORD');

        return res.status(200).json({ message: 'Password reset OTP sent.' });
    } catch (err) {
        return res.status(500).json({ message: 'Error processing forgot password: ' + err.message });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        const record = await OtpToken.findOne({ email: email.toLowerCase(), otp, purpose: 'RESET_PASSWORD' });
        if (!record || record.expiresAt < new Date()) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.passwordHash = await bcrypt.hash(newPassword, 10);
        await user.save();
        await OtpToken.deleteOne({ _id: record._id });

        return res.status(200).json({ message: 'Password reset successful!' });
    } catch (err) {
        return res.status(500).json({ message: 'Reset failed: ' + err.message });
    }
};
