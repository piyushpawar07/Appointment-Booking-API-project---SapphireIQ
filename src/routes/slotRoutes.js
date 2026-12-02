import express from 'express';
import authenticate from '../middleware/authMiddleware.js';
import authorizeRoles from '../middleware/roleMiddleware.js';
import { createSlot } from '../controllers/slotController.js';

const router = express.Router();

router.post('/', authenticate, authorizeRoles('provider', 'admin'), createSlot);

export default router;
