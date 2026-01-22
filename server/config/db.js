const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../neuro_fitness.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initDb();
    }
});

const initDb = () => {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT,
            role TEXT DEFAULT 'user',
            google_id TEXT,
            reset_token TEXT,
            reset_token_expiry INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Packages Table
        db.run(`CREATE TABLE IF NOT EXISTS packages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            duration_months INTEGER NOT NULL,
            price REAL NOT NULL,
            description TEXT,
            type TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (!err) {
                // Seed packages if empty
                db.get("SELECT count(*) as count FROM packages", [], (err, row) => {
                    if (row && row.count === 0) {
                        const stmt = db.prepare("INSERT INTO packages (name, duration_months, price, description, type) VALUES (?, ?, ?, ?, ?)");
                        const packages = [
                            ['Monthly Loss', 1, 2000.00, 'Intensive weight loss program for 1 month.', 'weight_loss'],
                            ['3 Months Loss', 3, 6500.00, 'Comprehensive weight loss program for 3 months.', 'weight_loss'],
                            ['Yearly Loss', 12, 13000.00, 'Full year weight loss transformation.', 'weight_loss'],
                            ['Monthly Gain', 1, 2000.00, 'Muscle building program for 1 month.', 'weight_gain'],
                            ['3 Months Gain', 3, 6500.00, 'Bulking program for 3 months.', 'weight_gain'],
                            ['Yearly Gain', 12, 13000.00, 'Full year muscle building transformation.', 'weight_gain']
                        ];
                        packages.forEach(pkg => stmt.run(pkg));
                        stmt.finalize();
                        console.log('Packages seeded.');
                    }
                });
            }
        });

        // Applications Table
        db.run(`CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            name TEXT,
            age INTEGER,
            height REAL,
            weight REAL,
            goal TEXT,
            workout_place TEXT,
            exercise_experience TEXT,
            diet_type TEXT,
            daily_activity TEXT,
            phone_number TEXT,
            photo_url TEXT,
            status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )`);
    });
};

// Export a wrapper to mimic promise-based pool
module.exports = {
    query: (text, params) => {
        return new Promise((resolve, reject) => {
            db.all(text, params, (err, rows) => {
                if (err) reject(err);
                else resolve([rows]); // Return as [rows] to match mysql2 format logic [rows, fields] roughly
            });
        });
    },
    execute: (text, params) => {
        return new Promise((resolve, reject) => {
            // Check if it's a SELECT or modifying query for run vs all
            if (text.trim().toUpperCase().startsWith('SELECT')) {
                db.all(text, params, (err, rows) => {
                    if (err) reject(err);
                    else resolve([rows]);
                });
            } else {
                db.run(text, params, function (err) {
                    if (err) reject(err);
                    else resolve([{ insertId: this.lastID, affectedRows: this.changes }]);
                });
            }
        });
    }
};
