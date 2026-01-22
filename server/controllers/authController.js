const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

exports.authUser = async (req, res) => {
    const { email, password } = req.body; // 'email' field will now carry username or email

    try {
        console.log('Login attempt:', { email, password });
        // Allow login with either email or username
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ? OR username = ?', [email, email]);
        console.log('User found:', rows[0]);
        const user = rows[0];

        if (user && (await bcrypt.compare(password, user.password_hash))) {
            res.json({
                _id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                headline: user.headline,
                phone: user.phone,
                bio: user.bio,
                token: generateToken(user.id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email/username or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateProfile = async (req, res) => {
    const { headline, phone, bio } = req.body;
    const userId = req.user.id; // Assumes protect middleware adds user to req

    try {
        await pool.execute(
            'UPDATE users SET headline = ?, phone = ?, bio = ? WHERE id = ?',
            [headline, phone, bio, userId]
        );

        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
        const updatedUser = rows[0];

        res.json({
            _id: updatedUser.id,
            username: updatedUser.username,
            email: updatedUser.email,
            role: updatedUser.role,
            headline: updatedUser.headline,
            phone: updatedUser.phone,
            bio: updatedUser.bio,
            token: generateToken(updatedUser.id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.registerUser = async (req, res) => {
    const { username, email, password } = req.body;

    // Simulating "Admin Signup Disabled" check if needed, but this is a general register
    // Only users can register via this endpoint
    try {
        const [existingUsers] = await pool.query('SELECT * FROM users WHERE email = ? OR username = ?', [email, username]);

        if (existingUsers.length > 0) {
            const usernameMatch = existingUsers.find(user => user.username === username);
            if (usernameMatch) {
                return res.status(400).json({ message: 'Username already exists' });
            }
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const result = await pool.execute(
            'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [username, email, hashedPassword, 'user']
        );

        const userId = result[0].insertId; // Adjust based on DB driver return

        res.status(201).json({
            _id: userId,
            username,
            email,
            role: 'user',
            token: generateToken(userId)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
