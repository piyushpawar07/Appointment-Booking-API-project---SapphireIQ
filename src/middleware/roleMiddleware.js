import AppError from '../utils/AppError.js';

const authorizeRoles = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return next(new AppError('Access denied', 403));
    }
    next();
};

export default authorizeRoles;
