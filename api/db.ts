import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

console.log('--- DATABASE SERVICE INITIALIZING ---');

// Import the base mysql2 package and chain .promise() to avoid ESM subpath errors
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'edutrack_pro',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
}).promise();

// Test the connection to RDS on startup
async function initializeDatabase() {
  try {
    const connection = await pool.getConnection();
    console.log(`Successfully connected to the database at ${process.env.DB_HOST || 'localhost'}`);
    connection.release();
  } catch (error) {
    console.error('Failed to connect to the database. Ensure your RDS instance is running and Security Groups allow access:', error);
  }
}

initializeDatabase();

export default pool;