import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

async function initializeCloudDatabase() {
    console.log("⏳ Connecting to AWS RDS...");

    try {
        // Hardcoding the connection just for this setup script
        const connection = await mysql.createConnection({
            host: 'terraform-20260630113823298100000001.csltv7shml5z.us-east-1.rds.amazonaws.com', // Your RDS endpoint
            user: 'admin',
            password: 'SecurePassword123!',
            database: 'edutrack_pro',
            multipleStatements: true
        });

        console.log("📖 Reading schema.sql...");
        const schemaPath = path.join(process.cwd(), 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log("🚀 Pushing tables to the cloud...");
        await connection.query(schemaSql);

        console.log("✅ AWS Database initialized successfully!");
        await connection.end();
    } catch (error) {
        console.error("❌ Failed to initialize database:", error);
    }
}

initializeCloudDatabase();