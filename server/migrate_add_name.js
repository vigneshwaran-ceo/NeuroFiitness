const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'neuro_fitness.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
        process.exit(1);
    }
});

db.run("ALTER TABLE applications ADD COLUMN name TEXT", (err) => {
    if (err) {
        if (err.message.includes('duplicate column name')) {
            console.log('Column "name" already exists. Skipping.');
        } else {
            console.error('Error adding column:', err.message);
            process.exit(1);
        }
    } else {
        console.log('Successfully added "name" column to applications table.');
    }
    db.close();
});
