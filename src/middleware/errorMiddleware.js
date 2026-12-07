import mongoose from 'mongoose';
import AppError from '../utils/AppError.js';

const notFound = (req, res, next) => {
    next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || 'Internal server error';
    let details = err.details;

    if (err.type === 'entity.parse.failed') {
        statusCode = 400;
        message = 'Malformed JSON in request body';
    } else if (err.code === 11000) {
        statusCode = 409;
        message = err.keyValue?.slot ? 'Slot is already booked' : 'Duplicate record';
        details = Object.keys(err.keyValue || {});
    } else if (err instanceof mongoose.Error.ValidationError) {
        statusCode = 400;
        message = 'Validation failed';
        details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    } else if (err instanceof mongoose.Error.CastError) {
        statusCode = 400;
        message = `Invalid value for ${err.path}`;
    } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Invalid or expired token';
    }

    if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
        console.error(err);
    }

    const body = { message };
    if (details) body.errors = details;
    if (statusCode >= 500 && process.env.NODE_ENV === 'production') body.message = 'Internal server error';

    return res.status(statusCode).json(body);
};

export { notFound, errorHandler };
