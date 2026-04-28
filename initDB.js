const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.resolve(__dirname, 'db/freezer_inventory.db');
const schemaPath = path.resolve(__dirname, 'db/schema.sql');

// Initialize database
const db = new sqlite3.Database(dbPath);

fs.readFile(schemaPath, 'utf8', (err, schema) => {
    if (err) {
        console.error('Failed to read schema:', err.message);
        process.exit(1);
    }
    db.exec(schema, (err) => {
        if (err) {
            console.error('Failed to initialize database:', err.message);
        } else {
            console.log('Database initialized successfully.');
        }
        db.close();
    });
});
