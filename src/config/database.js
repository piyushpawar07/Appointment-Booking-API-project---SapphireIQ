import mongoose from "mongoose";
import bookingModel from "../models/bookingModel.js";

const connectDB = async ()=>{
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected successfully");

        await bookingModel.syncIndexes();
        console.log("Booking indexes synced (unique index on slot)");
    } catch (error) {
        console.log("MongoDB connection failed", error);
        process.exit(1);
    }
}

export default connectDB;
