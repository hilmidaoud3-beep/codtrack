 const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "codtrack.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lightfunnel_id TEXT,
    date TEXT NOT NULL,
    product TEXT NOT NULL,
    full_name TEXT,
    phone TEXT,
    address TEXT,
    price REAL DEFAULT 0,
    confirmation TEXT DEFAULT 'EN COURS',
    shipping TEXT DEFAULT '',
    comment TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

module.exports = db;
