const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'neuro_fitness.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
        return;
    }
    console.log('Connected to database.');

    db.serialize(() => {
        // Update Monthly (both types)
        db.run("UPDATE packages SET price = 2000 WHERE duration_months = 1");

        // Update 3 Months (both types)
        db.run("UPDATE packages SET price = 6500 WHERE duration_months = 3");

        // Update Yearly (both types)
        db.run("UPDATE packages SET price = 13000 WHERE duration_months = 12");

        console.log('Prices updated successfully.');
    });
});
