const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../neuro_fitness.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // Add email to applications table
    db.run("ALTER TABLE applications ADD COLUMN email TEXT", (err) => {
        if (err) {
            if (err.message.includes('duplicate column')) {
                console.log('Email column already exists in applications table.');
            } else {
                console.error('Error adding email column:', err.message);
            }
        } else {
            console.log('Successfully added email column to applications table.');
        }
    });
});

db.close();
