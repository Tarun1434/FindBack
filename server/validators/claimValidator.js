import { body } from 'express-validator';
import mongoose from 'mongoose';
import { ITEM_STATUSES } from '../models/Item.js';

export const createClaimValidation = [
  body('itemId')
    .trim()
    .notEmpty()
    .withMessage('Item ID is required')
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('Invalid item ID format.'),

  body('proofDescription')
    .trim()
    .notEmpty()
    .withMessage('Ownership proof description is required')
    .isLength({ min: 10, max: 1500 })
    .withMessage('Proof description must be between 10 and 1500 characters'),

  body('supportingInfo')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Supporting information cannot exceed 500 characters'),
];

export const updateClaimStatusValidation = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Claim status is required')
    .isIn(['approved', 'rejected'])
    .withMessage('Status must be either approved or rejected'),

  body('reviewNote')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Review note cannot exceed 500 characters'),
];

export const adminItemStatusValidation = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Item status is required')
    .isIn(ITEM_STATUSES)
    .withMessage(`Status must be one of: ${ITEM_STATUSES.join(', ')}`),
];
