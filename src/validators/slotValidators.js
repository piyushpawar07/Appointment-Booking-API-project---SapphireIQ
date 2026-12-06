import Joi from 'joi';
import { objectId, timeString } from './commonValidators.js';

const startOfToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
};

const createSlotSchema = {
    body: Joi.object({
        date: Joi.date()
            .iso()
            .required()
            .custom((value, helpers) => {
                if (value < startOfToday()) {
                    return helpers.error('date.past');
                }
                return value;
            })
            .messages({
                'date.base': 'date must be a valid date',
                'date.format': 'date must be a valid ISO date (YYYY-MM-DD)',
                'date.past': 'date cannot be in the past',
            }),
        startTime: timeString().required(),
        endTime: timeString()
            .required()
            .custom((value, helpers) => {
                const { startTime } = helpers.state.ancestors[0];
                if (startTime && value <= startTime) {
                    return helpers.error('time.order');
                }
                return value;
            })
            .messages({ 'time.order': 'endTime must be later than startTime' }),
    }).required(),
};

const slotIdParamSchema = {
    params: Joi.object({
        slotId: objectId().required(),
    }),
};

export { createSlotSchema, slotIdParamSchema };
