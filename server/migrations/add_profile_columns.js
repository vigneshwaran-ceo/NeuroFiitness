const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../neuro_fitness.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // Add headline
    db.run("ALTER TABLE users ADD COLUMN headline TEXT", (err) => {
        if (err && !err.message.includes('duplicate column')) console.error(err.message);
        else console.log('Added headline column');
    });

    // Add phone
    db.run("ALTER TABLE users ADD COLUMN phone TEXT", (err) => {
        if (err && !err.message.includes('duplicate column')) console.error(err.message);
        else console.log('Added phone column');
    });

    // Add bio
    db.run("ALTER TABLE users ADD COLUMN bio TEXT", (err) => {
        if (err && !err.message.includes('duplicate column')) console.error(err.message);
        else console.log('Added bio column');
    });
});

db.close();
