import express from 'express';
import cookieParser from 'cookie-parser';

import userRoutes from './routes/userRoutes.js';
import slotRoutes from './routes/slotRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use('/api/users', userRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/auth', authRoutes);

app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Malformed JSON in request body' });
    }
    if (err.code === 11000) {
        return res.status(409).json({ message: 'Duplicate record', fields: Object.keys(err.keyValue || {}) });
    }
    return res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

export default app;
