import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import AppError from '../utils/AppError.js';

const authenticate = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1] || req.cookies.token;

    if (!token) {
        throw new AppError('No token provided', 401);
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        throw new AppError('Invalid or expired token', 401);
    }

    req.user = await userModel.findById(decoded.id);

    if (!req.user) {
        throw new AppError('User not found', 401);
    }

    next();
};

export default authenticate;
