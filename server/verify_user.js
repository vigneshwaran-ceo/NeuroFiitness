const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'neuro_fitness.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
        process.exit(1);
    }
});

const username = 'VIGNESHWARAN.2';

db.get("SELECT * FROM users WHERE username = ?", [username], (err, row) => {
    if (err) {
        console.error(err.message);
    } else {
        if (row) {
            console.log(`User found:`, row);
        } else {
            console.log(`User '${username}' NOT FOUND in database.`);
        }
    }
    db.close();
});
