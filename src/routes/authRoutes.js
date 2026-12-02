import express from 'express';
import authenticate from '../middleware/authMiddleware.js';
import { authRegister,authLogin,authLogout,authMe } from '../controllers/authController.js';

const authrouter = express.Router();

authrouter.post('/register', authRegister);
authrouter.post('/login', authLogin);
authrouter.get('/me', authenticate, authMe);
authrouter.post('/logout', authLogout);

export default authrouter;