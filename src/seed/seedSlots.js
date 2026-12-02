import mongoose from 'mongoose';
import dotenv from 'dotenv';

import User from '../models/userModel.js';
import Slot from '../models/slotModel.js';

dotenv.config();

const seedSlots = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB Connected');

        // Get all providers
        const providers = await User.find({
            role: 'provider'
        });

        if (providers.length !== 3) {
            throw new Error('Please seed three providers first.');
        }

        // Appointment timings
        const timings = [
            { startTime: '10:00', endTime: '11:00' },
            { startTime: '11:00', endTime: '12:00' },
            { startTime: '14:00', endTime: '15:00' }
        ];

        // Generate slots for the next seven days
        for (const provider of providers) {

            for (let i = 1; i <= 7; i++) {

                const date = new Date();
                date.setHours(0, 0, 0, 0);
                date.setDate(date.getDate() + i);

                for (const timing of timings) {

                    // Avoid duplicate slots when rerunning
                    await Slot.findOneAndUpdate(
                        {
                            provider: provider._id,
                            date,
                            startTime: timing.startTime,
                            endTime: timing.endTime
                        },
                        {
                            $setOnInsert: {
                                provider: provider._id,
                                date,
                                startTime: timing.startTime,
                                endTime: timing.endTime,
                                isBooked: false
                            }
                        },
                        {
                            upsert: true,
                            new: true
                        }
                    );
                }
            }
        }

        console.log('Appointment slots created successfully');

    } catch (error) {
        console.error('Slot Seeding Error:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

seedSlots();
