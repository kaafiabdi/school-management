import sequelize from './src/config/database';

async function cleanupSubjectIndices() {
    try {
        console.log("Dropping redundant indices from subjects table...");

        // Loop through code_2 to code_63
        for (let i = 2; i <= 63; i++) {
            const indexName = `code_${i}`;
            try {
                await sequelize.query(`ALTER TABLE subjects DROP INDEX ${indexName};`);
                console.log(`Dropped index ${indexName}`);
            } catch (err: any) {
                // Ignore if index doesn't exist
                if (!err.message.includes("check that it exists")) {
                    console.error(`Error dropping ${indexName}:`, err.message);
                }
            }
        }

        // Also try dropping the 'code' index if it's redundant (Sequelize will recreate it)
        try {
            await sequelize.query(`ALTER TABLE subjects DROP INDEX code;`);
            console.log(`Dropped index code`);
        } catch (err: any) {
            console.log("Could not drop index 'code', might be the primary or already gone.");
        }

        console.log("Cleanup complete.");
    } catch (error) {
        console.error("Cleanup failed:", error);
    } finally {
        await sequelize.close();
    }
}

cleanupSubjectIndices();
