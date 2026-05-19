const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'algorank.db');
const schemaPath = path.join(__dirname, 'schema.sql');

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const schema = fs.readFileSync(schemaPath, 'utf-8');
db.exec(schema);

// Migrations — add columns if they don't exist yet
const cols = db.prepare("PRAGMA table_info(users)").all().map(c => c.name);
if (!cols.includes('full_name')) {
  db.exec("ALTER TABLE users ADD COLUMN full_name TEXT NOT NULL DEFAULT ''");
  console.log('Migration: added full_name column');
}

console.log('Database initialized successfully at', dbPath);
db.close();
