const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'neuro_fitness.db');
const db = new sqlite3.Database(dbPath);

const username = process.argv[2];

if (!username) {
    console.log("Please provide a username. Usage: node delete_user.js <username>");
    process.exit(1);
}

db.serialize(() => {
    // Check if user exists first
    db.get("SELECT * FROM users WHERE username = ?", [username], (err, row) => {
        if (err) {
            console.error("Error reading database:", err.message);
            db.close();
            return;
        }

        if (!row) {
            console.log(`User '${username}' not found.`);
            db.close();
            return;
        }

        console.log(`Found user: ID=${row.id}, Username=${row.username}`);

        // Delete user
        db.run("DELETE FROM users WHERE username = ?", [username], function (err) {
            if (err) {
                console.error("Error deleting user:", err.message);
            } else {
                console.log(`Successfully deleted user '${username}' (Rows affected: ${this.changes})`);
            }
            db.close();
        });
    });
});
