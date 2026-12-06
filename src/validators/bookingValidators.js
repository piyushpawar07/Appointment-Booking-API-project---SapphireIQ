import Joi from 'joi';
import { objectId } from './commonValidators.js';

const createBookingSchema = {
    body: Joi.object({
        slotId: objectId().required(),
    }).required(),
};

const cancelBookingSchema = {
    params: Joi.object({
        bookingId: objectId().required(),
    }),
};

export { createBookingSchema, cancelBookingSchema };
