import mongoose from 'mongoose';

const bookingSchema = mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    slot:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Slot',
        required:true,
        unique:true
    },
    status:{
        type:String,
        required:true,
        enum:['confirmed'],
        default:'confirmed'
    }
},{timestamps:true});

const bookingModel = mongoose.model('Booking', bookingSchema);
export default bookingModel;
