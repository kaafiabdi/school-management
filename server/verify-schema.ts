import sequelize from './src/config/database';

async function verifySchema() {
    try {
        console.log("Checking columns in 'teachers' table:");
        const [teachersCols] = await sequelize.query("DESCRIBE teachers;");
        console.table(teachersCols);

        console.log("\nChecking columns in 'users' table:");
        const [usersCols] = await sequelize.query("DESCRIBE users;");
        console.table(usersCols);

        console.log("\nChecking columns in 'exams' table:");
        const [examsCols] = await sequelize.query("DESCRIBE exams;");
        console.table(examsCols);

        console.log("\nChecking columns in 'notifications' table:");
        const [notificationsCols] = await sequelize.query("DESCRIBE notifications;");
        console.table(notificationsCols);

    } catch (error) {
        console.error("Verification failed:", error);
    } finally {
        await sequelize.close();
    }
}

verifySchema();
