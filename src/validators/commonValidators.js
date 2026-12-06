import Joi from 'joi';

const objectId = () =>
    Joi.string()
        .trim()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .messages({ 'string.pattern.base': '{{#label}} must be a valid MongoDB ObjectId' });

const timeString = () =>
    Joi.string()
        .trim()
        .pattern(/^([01]\d|2[0-3]):[0-5]\d$/)
        .messages({ 'string.pattern.base': '{{#label}} must be in HH:mm format (24-hour)' });

export { objectId, timeString };
