import express from 'express';
import authenticate from '../middleware/authMiddleware.js';
import validate from '../middleware/validateMiddleware.js';
import { registerSchema, loginSchema } from '../validators/authValidators.js';
import { authRegister,authLogin,authLogout,authMe } from '../controllers/authController.js';

const authrouter = express.Router();

authrouter.post('/register', validate(registerSchema), authRegister);
authrouter.post('/login', validate(loginSchema), authLogin);
authrouter.get('/me', authenticate, authMe);
authrouter.post('/logout', authLogout);

export default authrouter;
