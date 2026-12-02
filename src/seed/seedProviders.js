import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/userModel.js';

dotenv.config();

const seedProviders = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB Connected');

        const providers = [
            {
                name: 'Provider One',
                email: 'provider1@gmail.com',
                password: 'TemporaryPassword123',
                role: 'provider'
            },
            {
                name: 'Provider Two',
                email: 'provider2@gmail.com',
                password: 'TemporaryPassword123',
                role: 'provider'
            },
            {
                name: 'Provider Three',
                email: 'provider3@gmail.com',
                password: 'TemporaryPassword123',
                role: 'provider'
            }
        ];

        for (const provider of providers) {
            provider.password = await bcrypt.hash(provider.password, 10);

            // $set (not $setOnInsert) so re-running also fixes providers
            // that were seeded earlier with a plain-text password
            await User.findOneAndUpdate(
                { email: provider.email },
                { $set: provider },
                { upsert: true, new: true }
            );
        }

        console.log('Three providers seeded successfully');

    } catch (error) {
        console.error('Seeding Error:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

seedProviders();
