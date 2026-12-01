import mongoose from 'mongoose';

const slotSchema = mongoose.Schema({
    date:{
        type:Date,
        required:true
    },
    provider:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    startTime:{
        type:String,
        required:true
    },
    endTime:{
        type:String,
        required:true
    },
    isBooked:{
        type:Boolean,
        default:false
    }
},{timestamps: true});

const slotModel = mongoose.model('Slot', slotSchema);
export default slotModel;