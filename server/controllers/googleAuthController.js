const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const pool = require('../config/db');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

exports.googleAuth = async (req, res) => {
    const { token } = req.body;
    try {
        // Verify the token from frontend
        // Note: For preview/dev without real keys, this will likely fail validation if we enforce strict checking against a non-existent ID.
        // But the code structure is correct.

        /* 
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const { name, email, sub } = ticket.getPayload();
        */

        // MOCK GOOGLE VERIFY for Preview purposes (since we don't have real keys)
        // In production, uncomment the above and remove this mock decode block
        // We will assume the token passed is just a mock string or decoded manually for now if using proper lib

        // Actually, let's try to verify it using the library. If it fails (bad token), handle error.
        // But wait, the frontend sends an ACCESS TOKEN from useGoogleLogin (implicit flow), not ID Token usually, unless configured.
        // useGoogleLogin returns access_token. We need to fetch user info with it.

        const response = await fetch(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${token}`);
        if (!response.ok) {
            throw new Error('Failed to fetch user data from Google');
        }
        const { name, email, sub } = await response.json();

        // Check if user exists
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        let user = rows[0];

        if (user) {
            // Update google_id if missing
            if (!user.google_id) {
                await pool.execute('UPDATE users SET google_id = ? WHERE id = ?', [sub, user.id]);
            }
        } else {
            // Register new user
            let newUsername = name;
            const [existingUsername] = await pool.query('SELECT * FROM users WHERE username = ?', [newUsername]);
            if (existingUsername.length > 0) {
                // If username exists, append a random number
                newUsername = `${name}${Math.floor(Math.random() * 1000)}`;
            }

            const result = await pool.execute(
                'INSERT INTO users (username, email, role, google_id) VALUES (?, ?, ?, ?)',
                [newUsername, email, 'user', sub]
            );
            user = { id: result[0].insertId, username: newUsername, email, role: 'user' };
        }

        res.json({
            _id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            token: generateToken(user.id)
        });

    } catch (error) {
        res.status(401).json({ message: 'Google Auth Failed: ' + error.message });
    }
};
