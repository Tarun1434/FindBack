import express from 'express';
import {
  createClaim,
  getMyClaims,
  getClaimsForItem,
  updateClaimStatus,
} from '../controllers/claimController.js';
import { protect } from '../middleware/authMiddleware.js';
import handleValidationErrors from '../middleware/validateMiddleware.js';
import {
  createClaimValidation,
  updateClaimStatusValidation,
} from '../validators/claimValidator.js';

const router = express.Router();

// All claim endpoints require authentication
router.use(protect);

router.post('/', createClaimValidation, handleValidationErrors, createClaim);
router.get('/my-claims', getMyClaims);
router.get('/item/:itemId', getClaimsForItem);
router.patch(
  '/:id/status',
  updateClaimStatusValidation,
  handleValidationErrors,
  updateClaimStatus
);

export default router;
