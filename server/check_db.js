const mysql = require('mysql2/promise');
require('dotenv').config();

async function check() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'school_admin',
            password: process.env.DB_PASSWORD || 'School@2026',
            database: process.env.DB_NAME || 'school_management'
        });

        console.log('Connected to MySQL.');

        const [students] = await connection.execute('SELECT COUNT(*) as count FROM students');
        const [teachers] = await connection.execute('SELECT COUNT(*) as count FROM teachers');
        const [classes] = await connection.execute('SELECT COUNT(*) as count FROM classes');
        const [fees] = await connection.execute('SELECT COUNT(*) as count FROM fees');

        console.log({
            students: students[0].count,
            teachers: teachers[0].count,
            classes: classes[0].count,
            fees: fees[0].count
        });

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

check();
