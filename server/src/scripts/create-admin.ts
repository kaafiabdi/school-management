import { User } from '../models';
import { connectDB } from '../config/database';
import sequelize from '../config/database';
import bcrypt from 'bcryptjs';

const seedAdmin = async () => {
    try {
        await connectDB();
        await sequelize.sync(); // Ensure tables exist

        const email = 'admin@school.com';
        const plainPassword = 'adminpassword';
        const hashedPassword = await bcrypt.hash(plainPassword, 10);

        // Check if admin exists
        const adminExists = await User.findOne({ where: { email } });

        if (adminExists) {
            console.log('Admin user exists. Updating password to ensure it matches seed...');
            await adminExists.update({ password: hashedPassword });
            console.log('Admin password updated successfully.');
        } else {
            const admin = await User.create({
                name: 'Admin User',
                email: email,
                password: hashedPassword,
                role: 'admin'
            });
            console.log('Admin user created successfully:', admin.toJSON());
        }
    } catch (error) {
        console.error('Error seeding admin:', error);
    } finally {
        await sequelize.close();
    }
};

seedAdmin();
