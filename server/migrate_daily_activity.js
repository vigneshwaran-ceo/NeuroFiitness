const db = require('./config/db');

async function migrate() {
    try {
        console.log('Adding daily_activity column to applications table...');
        try {
            await db.execute("ALTER TABLE applications ADD COLUMN daily_activity TEXT");
            console.log('Successfully added daily_activity column.');
        } catch (err) {
            if (err.message && err.message.includes('duplicate column name')) {
                console.log('Column daily_activity already exists.');
            } else {
                throw err;
            }
        }
    } catch (error) {
        console.error('Migration failed:', error);
    }
}

migrate();
