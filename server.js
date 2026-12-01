import app from './src/app.js';
import connectToDB from './src/config/database.js';
import dotenv from 'dotenv';

import userRoutes from './src/routes/userRoutes.js';
import slotRoutes from './src/routes/slotRoutes.js';
import bookingRoutes from './src/routes/bookingRoutes.js';

dotenv.config();

app.use('/api/users', userRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/bookings', bookingRoutes);

connectToDB();



app.listen("3000",()=>{
    console.log("Server is running on port 3000");
})
