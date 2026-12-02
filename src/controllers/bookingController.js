import bookingModel from '../models/bookingModel.js';
import slotModel from '../models/slotModel.js';


const bookSlot = async (req, res) => {
    const { slotId } = req.body;    

    if (!slotId) {
        return res.status(400).json({ message: 'slotId is required' });
    }

    try{
        const slot = await slotModel.findById(slotId);
        if (!slot) {
            return res.status(404).json({ message: 'Slot not found' });
        }

        const booking = await bookingModel.create({
            slot: slotId,
            user: req.user._id ,
            status:'confirmed',
        });

        slot.isBooked = true;
        await slot.save();

        return res.status(201).json({ message: 'Slot booked successfully', booking });      

    }catch (error) {
        return res.status(400).json({ message: 'Could not book slot', error: error.message });
    }
};

const getMyBookings = async (req, res) => {
    try {
        const bookings = await bookingModel.find({ user: req.user._id }).populate('slot');
        return res.status(200).json({ message: 'Bookings retrieved successfully', bookings });
    }catch(error){
        return res.status(400).json({ message: 'Could not retrieve bookings', error: error.message });  
    };
};

const cancelBooking = async(req,res)=>{
    const { bookingId } = req.params;

    try{
        const booking = await bookingModel.findById(bookingId).populate('slot');

        if(!booking){
            return res.status(404).json({
                message:"Booking not found"
            })
        }

        await booking.deleteOne();

        booking.slot.isBooked = false;
        await booking.slot.save();  

        return res.status(200).json({
            message:"Booking cancelled successfully"
        });
    }catch(error){
        return res.status(400).json({ message: 'Could not cancel booking', error: error.message });
    }
}

export { bookSlot, getMyBookings, cancelBooking };