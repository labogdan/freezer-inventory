// Node.js + Express code to manage freezer inventory using SQLite

const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const port = 8080;
const db = new sqlite3.Database('db/freezer_inventory.db');

// Middleware
app.use(bodyParser.json());
// app.use(express.static(path.join(__dirname, 'build')));
app.use(express.static(path.resolve(__dirname, "./frontend/build")));
// Endpoint to read all freezers
app.get('/api/freezers', (req, res) => {
    db.all('SELECT * FROM Freezers', (err, rows) => {
        if (err) {
            console.error(err);
            res.status(500).send('Error fetching freezers');
        } else {
            res.json(rows);
        }
    });
});


// Endpoint to read all items from a specified freezer
app.get('/api/freezer/:id/items', (req, res) => {
    const freezerId = req.params.id;
    db.all('SELECT * FROM Items WHERE FreezerID = ?', [freezerId], (err, rows) => {
        if (err) {
            console.error(err);
            res.status(500).send('Error fetching items');
        } else {
            res.json(rows);
        }
    });
});

// Endpoint to add an item
app.post('/api/item', (req, res) => {
    const { itemName, categoryId, freezerId, quantity, unit, expirationDate } = req.body;
    const query = `INSERT INTO Items (ItemName, CategoryID, FreezerID, Quantity, Unit, ExpirationDate) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(
        query,
        [itemName, categoryId, freezerId, quantity, unit, expirationDate],
        function (err) {
            if (err) {
                console.error(err);
                res.status(500).send('Error adding item');
            } else {
                res.status(201).json({ ItemID: this.lastID });
            }
        }
    );
});

// Endpoint to delete an item
app.delete('/api/item/:id', (req, res) => {
    const itemId = req.params.id;
    db.run('DELETE FROM Items WHERE ItemID = ?', [itemId], function (err) {
        if (err) {
            console.error(err);
            res.status(500).send('Error deleting item');
        } else {
            res.status(204).send();
        }
    });
});

// Endpoint to update the quantity of an item
app.put('/api/item/:id/quantity', (req, res) => {
    const itemId = req.params.id;
    const { quantity } = req.body;
    const query = 'UPDATE Items SET Quantity = ? WHERE ItemID = ?';
    db.run(query, [quantity, itemId], function (err) {
        if (err) {
            console.error(err);
            res.status(500).send('Error updating quantity');
        } else {
            res.json({ rowsUpdated: this.changes });
        }
    });
});

// Serve React frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend/build', 'index.html'));
});

// app.get("*", (req, res) => {
//     let url = path.join(__dirname, 'frontend/build', 'index.html');
//     if (!url.startsWith('/app/'))
//         url = url.substring(1);
//     res.sendFile(url);
// });

// Start server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
