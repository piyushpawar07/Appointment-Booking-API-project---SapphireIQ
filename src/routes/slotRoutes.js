import express from 'express';
import authenticate from '../middleware/authMiddleware.js';
import authorizeRoles from '../middleware/roleMiddleware.js';
import validate from '../middleware/validateMiddleware.js';
import { createSlotSchema, slotIdParamSchema } from '../validators/slotValidators.js';
import { createSlot,getSlots,deleteSlot } from '../controllers/slotController.js';

const router = express.Router();

router.post('/', authenticate, authorizeRoles('provider', 'admin'), validate(createSlotSchema), createSlot);
router.get('/', authenticate, authorizeRoles('provider', 'admin'), getSlots);
router.delete('/:slotId', authenticate, authorizeRoles('provider', 'admin'), validate(slotIdParamSchema), deleteSlot);

export default router;
