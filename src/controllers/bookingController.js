import bookingModel from '../models/bookingModel.js';
import slotModel from '../models/slotModel.js';

const getSlotStart = (slot) => {
    const start = new Date(slot.date);
    const [hours, minutes] = slot.startTime.split(':').map(Number);
    start.setHours(hours, minutes, 0, 0);
    return start;
};

const bookSlot = async (req, res) => {
    const { slotId } = req.body;
    const userId = req.user._id;

    try {
        const slot = await slotModel.findById(slotId);

        if (!slot) {
            return res.status(404).json({ message: 'Slot not found' });
        }

        if (slot.provider.toString() === userId.toString()) {
            return res.status(403).json({ message: 'You cannot book your own slot' });
        }

        if (getSlotStart(slot) <= new Date()) {
            return res.status(400).json({ message: 'Cannot book a slot in the past' });
        }

        const claimedSlot = await slotModel.findOneAndUpdate(
            { _id: slotId, isBooked: false },
            { $set: { isBooked: true } },
            { new: true }
        );

        if (!claimedSlot) {
            return res.status(409).json({ message: 'Slot is already booked' });
        }

        let booking;
        try {
            booking = await bookingModel.create({
                slot: slotId,
                user: userId,
                status: 'confirmed',
            });
        } catch (error) {
            if (error.code === 11000) {
                return res.status(409).json({ message: 'Slot is already booked' });
            }
            await slotModel.updateOne({ _id: slotId }, { $set: { isBooked: false } });
            throw error;
        }

        return res.status(201).json({ message: 'Slot booked successfully', booking });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Slot is already booked' });
        }
        return res.status(500).json({ message: 'Could not book slot', error: error.message });
    }
};

const getMyBookings = async (req, res) => {
    try {
        const bookings = await bookingModel.find({ user: req.user._id }).populate('slot');
        return res.status(200).json({ message: 'Bookings retrieved successfully', bookings });
    } catch (error) {
        return res.status(500).json({ message: 'Could not retrieve bookings', error: error.message });
    }
};

const cancelBooking = async (req, res) => {
    const { bookingId } = req.params;

    try {
        const booking = await bookingModel.findById(bookingId);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (booking.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'You are not allowed to cancel this booking' });
        }

        const deleted = await bookingModel.findOneAndDelete({ _id: bookingId, user: req.user._id });

        if (!deleted) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        await slotModel.updateOne({ _id: deleted.slot, isBooked: true }, { $set: { isBooked: false } });

        return res.status(200).json({ message: 'Booking cancelled successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Could not cancel booking', error: error.message });
    }
};

export { bookSlot, getMyBookings, cancelBooking };
