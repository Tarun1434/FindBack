import express from 'express';
import {
  createItem,
  getItems,
  getMyReports,
  getItemById,
  updateItem,
  deleteItem,
  getItemMatches,
  checkDuplicateReports,
} from '../controllers/itemController.js';
import { protect, optionalProtect, requireDatabase } from '../middleware/authMiddleware.js';
import { uploadItemImage } from '../middleware/uploadMiddleware.js';
import {
  createItemValidation,
  updateItemValidation,
  checkDuplicatesValidation,
  validateItemRequest,
} from '../validators/itemValidator.js';

const router = express.Router();

// IMPORTANT: Define specific routes BEFORE /:id so Express doesn't treat them as ObjectIds
router.get('/my-reports', protect, getMyReports);
router.post(
  '/check-duplicates',
  protect,
  checkDuplicatesValidation,
  validateItemRequest,
  checkDuplicateReports
);
router.get('/matches/:itemId', protect, getItemMatches);

router
  .route('/')
  .get(requireDatabase, getItems)
  .post(
    protect,
    uploadItemImage,
    createItemValidation,
    validateItemRequest,
    createItem
  );

router
  .route('/:id')
  .get(requireDatabase, optionalProtect, getItemById)
  .put(
    protect,
    uploadItemImage,
    updateItemValidation,
    validateItemRequest,
    updateItem
  )
  .delete(protect, deleteItem);

export default router;
