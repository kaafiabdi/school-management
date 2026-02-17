import sequelize from './src/config/database';

async function cleanupIndexes() {
    try {
        const [results]: any[] = await sequelize.query("SHOW INDEX FROM users;");
        console.log(`Found ${results.length} indexes.`);

        for (const index of results) {
            const indexName = index.Key_name;
            if (indexName.startsWith('email') || indexName === 'users_email_unique') {
                console.log(`Dropping index: ${indexName}`);
                await sequelize.query(`ALTER TABLE users DROP INDEX ${indexName};`).catch(err => {
                    console.error(`Failed to drop ${indexName}:`, err.message);
                });
            }
        }
        console.log("Cleanup complete.");
    } catch (error) {
        console.error("Error during cleanup:", error);
    } finally {
        await sequelize.close();
    }
}

cleanupIndexes();
