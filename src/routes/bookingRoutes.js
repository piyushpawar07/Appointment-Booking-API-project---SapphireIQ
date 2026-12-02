import express from 'express';
import authenticate from '../middleware/authMiddleware.js';
import { bookSlot,getMyBookings,cancelBooking } from '../controllers/bookingController.js';


const router = express.Router();

router.post('/', authenticate, bookSlot);
router.get('/', authenticate, getMyBookings);
router.delete('/:bookingId', authenticate, cancelBooking);

export default router;
