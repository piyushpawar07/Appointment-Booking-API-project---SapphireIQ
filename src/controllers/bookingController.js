import bookingModel from '../models/bookingModel.js';
import slotModel from '../models/slotModel.js';
import AppError from '../utils/AppError.js';

const getSlotStart = (slot) => {
    const start = new Date(slot.date);
    const [hours, minutes] = slot.startTime.split(':').map(Number);
    start.setHours(hours, minutes, 0, 0);
    return start;
};

const bookSlot = async (req, res) => {
    const { slotId } = req.body;
    const userId = req.user._id;

    const slot = await slotModel.findById(slotId);

    if (!slot) {
        throw new AppError('Slot not found', 404);
    }

    if (slot.provider.toString() === userId.toString()) {
        throw new AppError('You cannot book your own slot', 403);
    }

    if (getSlotStart(slot) <= new Date()) {
        throw new AppError('Cannot book a slot in the past', 400);
    }

    const claimedSlot = await slotModel.findOneAndUpdate(
        { _id: slotId, isBooked: false },
        { $set: { isBooked: true } },
        { new: true }
    );

    if (!claimedSlot) {
        throw new AppError('Slot is already booked', 409);
    }

    let booking;
    try {
        booking = await bookingModel.create({
            slot: slotId,
            user: userId,
            status: 'confirmed',
        });
    } catch (error) {
        if (error.code !== 11000) {
            await slotModel.updateOne({ _id: slotId }, { $set: { isBooked: false } });
        }
        throw error;
    }

    return res.status(201).json({ message: 'Slot booked successfully', booking });
};

const getMyBookings = async (req, res) => {
    const bookings = await bookingModel.find({ user: req.user._id }).populate('slot');
    return res.status(200).json({ message: 'Bookings retrieved successfully', bookings });
};

const cancelBooking = async (req, res) => {
    const { bookingId } = req.params;

    const booking = await bookingModel.findById(bookingId);

    if (!booking) {
        throw new AppError('Booking not found', 404);
    }

    if (booking.user.toString() !== req.user._id.toString()) {
        throw new AppError('You are not allowed to cancel this booking', 403);
    }

    const deleted = await bookingModel.findOneAndDelete({ _id: bookingId, user: req.user._id });

    if (!deleted) {
        throw new AppError('Booking not found', 404);
    }

    await slotModel.updateOne({ _id: deleted.slot, isBooked: true }, { $set: { isBooked: false } });

    return res.status(200).json({ message: 'Booking cancelled successfully' });
};

export { bookSlot, getMyBookings, cancelBooking };
