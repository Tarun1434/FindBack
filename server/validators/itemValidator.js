import { body, validationResult } from 'express-validator';
import { ITEM_CATEGORIES, ITEM_STATUSES, ITEM_TYPES } from '../models/Item.js';
import { deleteUploadedFile } from '../middleware/uploadMiddleware.js';

const validateDateNotFuture = (value) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Please provide a valid date.');
  }
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (parsed > tomorrow) {
    throw new Error('Date cannot be in the future.');
  }
  return true;
};

export const createItemValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Item title is required')
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),

  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isIn(ITEM_CATEGORIES)
    .withMessage(`Category must be one of: ${ITEM_CATEGORIES.join(', ')}`),

  body('type')
    .trim()
    .notEmpty()
    .withMessage('Report type is required')
    .isIn(ITEM_TYPES)
    .withMessage('Report type must be either lost or found'),

  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Location must be between 2 and 200 characters'),

  body('date')
    .notEmpty()
    .withMessage('Lost or found date is required')
    .custom(validateDateNotFuture),

  body('identifyingDetails')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Identifying details cannot exceed 1000 characters'),
];

export const updateItemValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),

  body('category')
    .optional()
    .trim()
    .isIn(ITEM_CATEGORIES)
    .withMessage(`Category must be one of: ${ITEM_CATEGORIES.join(', ')}`),

  body('type')
    .optional()
    .trim()
    .isIn(ITEM_TYPES)
    .withMessage('Report type must be either lost or found'),

  body('location')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Location must be between 2 and 200 characters'),

  body('date')
    .optional()
    .custom(validateDateNotFuture),

  body('identifyingDetails')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Identifying details cannot exceed 1000 characters'),

  body('status')
    .optional()
    .trim()
    .isIn(ITEM_STATUSES)
    .withMessage(`Status must be one of: ${ITEM_STATUSES.join(', ')}`),
];

export const checkDuplicatesValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Item title is required to check for duplicates')
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters'),

  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isIn(ITEM_CATEGORIES)
    .withMessage(`Category must be one of: ${ITEM_CATEGORIES.join(', ')}`),

  body('type')
    .trim()
    .notEmpty()
    .withMessage('Report type is required')
    .isIn(ITEM_TYPES)
    .withMessage('Report type must be either lost or found'),

  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Location must be between 2 and 200 characters'),

  body('date')
    .notEmpty()
    .withMessage('Date is required')
    .custom(validateDateNotFuture),
];

// Clean up an uploaded image if form field validation fails
export const validateItemRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    if (req.file) {
      deleteUploadedFile(`/uploads/${req.file.filename}`);
    }

    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      message: formattedErrors[0].message,
      errors: formattedErrors,
    });
  }

  next();
};
