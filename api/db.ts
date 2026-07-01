import Database from 'better-sqlite3';
import path from 'path';

console.log('--- DATABASE SERVICE INITIALIZING ---');

const databasePath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(databasePath);

db.pragma('journal_mode = WAL');

console.log(`Successfully connected to SQLite database at ${databasePath}`);

export default db;
