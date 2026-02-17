import sequelize from './src/config/database';

async function checkIndexes() {
    try {
        const [results] = await sequelize.query("SHOW INDEX FROM users;");
        console.log("Indexes on users table:");
        console.table(results);
    } catch (error) {
        console.error("Error checking indexes:", error);
    } finally {
        await sequelize.close();
    }
}

checkIndexes();
