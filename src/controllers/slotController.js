import slotModel from '../models/slotModel.js';

const createSlot = async (req, res) => {
    const { date, startTime, endTime } = req.body;

    const slotStart = new Date(date);
    const [hours, minutes] = startTime.split(':').map(Number);
    slotStart.setHours(hours, minutes, 0, 0);

    if (slotStart <= new Date()) {
        return res.status(400).json({ message: 'Slot start time cannot be in the past' });
    }

    try {
        const slot = await slotModel.create({
            date,
            startTime,
            endTime,
            provider: req.user._id
        });

        return res.status(201).json({ message: 'Slot created successfully', slot });
    } catch (error) {
        return res.status(400).json({ message: 'Could not create slot', error: error.message });
    }
};

const getSlots = async (req,res)=>{
    try {
        const slots = await slotModel.find({ provider: req.user._id });
        return res.status(200).json({ message: 'Slots retrieved successfully', slots });
    } catch (error) {
        return res.status(500).json({ message: 'Could not retrieve slots', error: error.message });
    }
}

const deleteSlot = async (req, res) => {
    const { slotId } = req.params;

    try{
        const slot = await slotModel.findById(slotId);

        if(!slot){
            return res.status(404).json({
                message:"Slot not found"
            })
        }

        if(slot.provider.toString() !== req.user._id.toString()){
            return res.status(403).json({
                message:"You are not authorized to delete this slot"
            })
        }

        const deleted = await slotModel.findOneAndDelete({ _id: slotId, isBooked: false });

        if(!deleted){
            return res.status(409).json({
                message:"Cannot delete a slot that is already booked"
            })
        }

        return res.status(200).json({
            message:"Slot deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not delete slot', error: error.message });
    }
}

export { createSlot, getSlots, deleteSlot };
