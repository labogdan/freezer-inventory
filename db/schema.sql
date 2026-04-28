-- SQLite Schema for Tracking Items in Multiple Freezers

-- Table to store information about freezers
CREATE TABLE Freezers (
    FreezerID INTEGER PRIMARY KEY AUTOINCREMENT,
    FreezerName TEXT NOT NULL,
    Location TEXT NOT NULL
);

-- Table to store item categories (optional, for organization)
CREATE TABLE Categories (
    CategoryID INTEGER PRIMARY KEY AUTOINCREMENT,
    CategoryName TEXT NOT NULL
);

-- Table to store items within freezers
CREATE TABLE Items (
    ItemID INTEGER PRIMARY KEY AUTOINCREMENT,
    ItemName TEXT NOT NULL,
    CategoryID INTEGER,
    FreezerID INTEGER,
    Quantity INTEGER NOT NULL CHECK (Quantity >= 0),
    Unit TEXT NOT NULL, -- e.g., 'lb', 'pack', 'oz'
    DateAdded DATE NOT NULL DEFAULT (date('now')),
    ExpirationDate DATE, -- NULL if no expiration
    FOREIGN KEY (CategoryID) REFERENCES Categories(CategoryID),
    FOREIGN KEY (FreezerID) REFERENCES Freezers(FreezerID) ON DELETE CASCADE
);

-- Table to log item transactions (e.g., adding or removing items)
CREATE TABLE Transactions (
    TransactionID INTEGER PRIMARY KEY AUTOINCREMENT,
    ItemID INTEGER,
    TransactionType TEXT NOT NULL CHECK (TransactionType IN ('Add', 'Remove')),
    Quantity INTEGER NOT NULL CHECK (Quantity > 0),
    TransactionDate DATETIME NOT NULL DEFAULT (datetime('now')),
    Notes TEXT,
    FOREIGN KEY (ItemID) REFERENCES Items(ItemID) ON DELETE CASCADE
);