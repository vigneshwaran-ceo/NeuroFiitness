const pool = require('../config/db');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

// Mock Transporter (Log to console)
// In production, configure this with real credentials
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        const user = rows[0];

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const resetToken = crypto.randomBytes(20).toString('hex');
        const tokenExpiry = Date.now() + 3600000; // 1 hour

        await pool.execute('UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?', [resetToken, tokenExpiry, user.id]);

        const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

        // Send Email
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Neuro Fitness - Password Reset',
            text: `You requested a password reset. Click the following link to reset your password: ${resetUrl}`
        };

        // For this preview, we might fail sending if no creds, so just log it.
        try {
            // await transporter.sendMail(mailOptions);
            console.log(`[MOCK EMAIL] To: ${user.email} | Subject: Is Password Reset | Link: ${resetUrl}`);
            res.json({ message: 'Password reset link sent to email (Check Server Console for Link in Preview)' });
        } catch (emailError) {
            console.error('Email send failed:', emailError);
            // Fallback for preview
            console.log(`[FALLBACK] Reset Link: ${resetUrl}`);
            res.json({ message: 'Password reset link generated (Check Server Console)' });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.resetPassword = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE reset_token = ? AND reset_token_expiry > ?', [token, Date.now()]);
        const user = rows[0];

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired token' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.execute('UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?', [hashedPassword, user.id]);

        res.json({ message: 'Password successfully updated' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
