import sequelize from './src/config/database';

async function checkSubjectsIndexes() {
    try {
        const [results] = await sequelize.query("SHOW INDEX FROM subjects;");
        console.log("Indexes on subjects table:");
        console.table(results);
    } catch (error) {
        console.error("Error checking indexes:", error);
    } finally {
        await sequelize.close();
    }
}

checkSubjectsIndexes();
