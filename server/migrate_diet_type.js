const db = require('./config/db');

async function migrate() {
    try {
        console.log('Adding diet_type column to applications table...');
        try {
            await db.execute("ALTER TABLE applications ADD COLUMN diet_type TEXT");
            console.log('Successfully added diet_type column.');
        } catch (err) {
            if (err.message && err.message.includes('duplicate column name')) {
                console.log('Column diet_type already exists.');
            } else {
                throw err;
            }
        }
    } catch (error) {
        console.error('Migration failed:', error);
    }
}

migrate();
