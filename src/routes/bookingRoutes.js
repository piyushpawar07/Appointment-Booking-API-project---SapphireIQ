import express from 'express';
import authenticate from '../middleware/authMiddleware.js';
import authorizeRoles from '../middleware/roleMiddleware.js';
import validate from '../middleware/validateMiddleware.js';
import { createBookingSchema, cancelBookingSchema } from '../validators/bookingValidators.js';
import { bookSlot,getMyBookings,cancelBooking } from '../controllers/bookingController.js';


const router = express.Router();

router.post('/', authenticate, authorizeRoles('user'), validate(createBookingSchema), bookSlot);
router.get('/', authenticate, getMyBookings);
router.delete('/:bookingId', authenticate, validate(cancelBookingSchema), cancelBooking);

export default router;
