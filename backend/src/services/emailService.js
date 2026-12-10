import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // TLS
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

export const sendOtp = async (toEmail, otp, purpose = 'REGISTER') => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.warn(`[EmailService]: SMTP credentials not set. Simulated OTP for ${toEmail}: ${otp}`);
            return true;
        }

        const subject = purpose === 'REGISTER' 
            ? 'CineVault - Email Verification OTP' 
            : 'CineVault - Password Reset OTP';

        const html = `
            <div style="background-color: #0d0e11; color: #ffffff; padding: 30px; font-family: monospace; border: 1px solid #ff706f;">
                <h1 style="color: #ff706f; margin-top: 0;">CINEVAULT_SECURITY_GATEWAY</h1>
                <p style="font-size: 14px; letter-spacing: 1px;">YOUR SINGLE-USE AUTHENTICATION CODE IS:</p>
                <div style="font-size: 32px; font-weight: bold; color: #ff706f; background: rgba(255, 112, 111, 0.1); padding: 15px; border-left: 4px solid #ff706f; margin: 20px 0; letter-spacing: 4px;">
                    ${otp}
                </div>
                <p style="font-size: 12px; color: #888888;">Code expires in 10 minutes. If you did not request this, dismiss this alert.</p>
            </div>
        `;

        await transporter.sendMail({
            from: `"CineVault Terminal" <${process.env.SMTP_USER}>`,
            to: toEmail,
            subject,
            html
        });

        console.log(`[EmailService]: OTP successfully dispatched to ${toEmail}`);
        return true;
    } catch (error) {
        console.error(`[EmailService Error]: Failed to send OTP to ${toEmail}:`, error.message);
        // Do not crash registration if email fails; log it so developers can still test
        return false;
    }
};
