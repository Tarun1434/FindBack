import express from 'express';
import {
  getAllUsers,
  getAllItems,
  getAllClaims,
  adminUpdateItemStatus,
  adminDeleteItem,
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import handleValidationErrors from '../middleware/validateMiddleware.js';
import { adminItemStatusValidation } from '../validators/claimValidator.js';

const router = express.Router();

// Every admin route requires valid JWT AND role === 'admin'
router.use(protect, authorize('admin'));

router.get('/users', getAllUsers);
router.get('/items', getAllItems);
router.get('/claims', getAllClaims);
router.patch(
  '/items/:id/status',
  adminItemStatusValidation,
  handleValidationErrors,
  adminUpdateItemStatus
);
router.delete('/items/:id', adminDeleteItem);

export default router;
