import slotModel from '../models/slotModel.js';
import AppError from '../utils/AppError.js';

const createSlot = async (req, res) => {
    const { date, startTime, endTime } = req.body;

    const slotStart = new Date(date);
    const [hours, minutes] = startTime.split(':').map(Number);
    slotStart.setHours(hours, minutes, 0, 0);

    if (slotStart <= new Date()) {
        throw new AppError('Slot start time cannot be in the past', 400);
    }

    const slot = await slotModel.create({
        date,
        startTime,
        endTime,
        provider: req.user._id
    });

    return res.status(201).json({ message: 'Slot created successfully', slot });
};

const getSlots = async (req, res) => {
    const slots = await slotModel.find({ provider: req.user._id });
    return res.status(200).json({ message: 'Slots retrieved successfully', slots });
}

const deleteSlot = async (req, res) => {
    const { slotId } = req.params;

    const slot = await slotModel.findById(slotId);

    if (!slot) {
        throw new AppError('Slot not found', 404);
    }

    if (slot.provider.toString() !== req.user._id.toString()) {
        throw new AppError('You are not authorized to delete this slot', 403);
    }

    const deleted = await slotModel.findOneAndDelete({ _id: slotId, isBooked: false });

    if (!deleted) {
        throw new AppError('Cannot delete a slot that is already booked', 409);
    }

    return res.status(200).json({ message: 'Slot deleted successfully' });
}

export { createSlot, getSlots, deleteSlot };
