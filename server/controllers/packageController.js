const pool = require('../config/db');

exports.getPackages = async (req, res) => {
    const { type } = req.query; // 'weight_loss' or 'weight_gain'

    try {
        let query = 'SELECT * FROM packages';
        const params = [];

        if (type) {
            query += ' WHERE type = ?';
            params.push(type);
        }

        const [rows] = await pool.query(query, params);
        res.json(rows);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
