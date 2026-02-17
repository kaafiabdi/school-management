import { User } from '../models';
import { connectDB } from '../config/database';
import sequelize from '../config/database';
import bcrypt from 'bcryptjs';

const seedUser = async () => {
    try {
        await connectDB();
        await sequelize.sync(); // Ensure tables exist

        const email = 'akaafi25@gmail.com';
        const plainPassword = 'kaafi123';
        const hashedPassword = await bcrypt.hash(plainPassword, 10);

        // Check if user exists
        const userExists = await User.findOne({ where: { email } });

        if (userExists) {
            console.log(`User ${email} exists. Updating password...`);
            await userExists.update({ password: hashedPassword, role: 'admin' });
            console.log('User password/role updated successfully.');
        } else {
            const user = await User.create({
                name: 'Akaafi User',
                email: email,
                password: hashedPassword,
                role: 'admin' // Defaulting to admin for full access
            });
            console.log('User created successfully:', user.toJSON());
        }
    } catch (error) {
        console.error('Error seeding user:', error);
    } finally {
        await sequelize.close();
    }
};

seedUser();
