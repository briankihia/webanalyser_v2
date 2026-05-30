const sqlite3 = require('@louislam/sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'dev-data', 'brian', 'kuma.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // Delete all heartbeats for monitor_id = 1
    db.run("DELETE FROM heartbeat WHERE monitor_id = 1", function(err) {
        if (err) {
            console.error("Error clearing heartbeats:", err.message);
        } else {
            console.log(`Cleared ${this.changes} heartbeats for monitor 1.`);
        }
    });

    db.close((err) => {
        if (err) {
            console.error("Error closing database:", err.message);
        } else {
            console.log("Database connection closed.");
        }
    });
});
