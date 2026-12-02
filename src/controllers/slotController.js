import slotModel from '../models/slotModel.js';

// Minimal slot creation, just enough to exercise the auth/role middleware.
// Full slot management belongs to Module 3.
const createSlot = async (req, res) => {
    const { date, startTime, endTime } = req.body;

    if (!date || !startTime || !endTime) {
        return res.status(400).json({ message: 'date, startTime and endTime are required' });
    }

    try {
        const slot = await slotModel.create({
            date,
            startTime,
            endTime,
            provider: req.user._id // the logged-in provider owns the slot
        });

        return res.status(201).json({ message: 'Slot created successfully', slot });
    } catch (error) {
        return res.status(400).json({ message: 'Could not create slot', error: error.message });
    }
};

export { createSlot };
