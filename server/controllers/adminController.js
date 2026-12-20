import mongoose from 'mongoose';
import User from '../models/User.js';
import Item, { ITEM_STATUSES, ITEM_TYPES } from '../models/Item.js';
import Claim, { CLAIM_STATUSES } from '../models/Claim.js';
import { deleteUploadedFile } from '../middleware/uploadMiddleware.js';

// @desc    Get all registered users (never exposes password hashes)
// @route   GET /api/admin/users
// @access  Private (Admin only)
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select('name email role createdAt updatedAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all lost and found items for admin management
// @route   GET /api/admin/items
// @access  Private (Admin only)
export const getAllItems = async (req, res, next) => {
  try {
    const { type, status, search } = req.query;
    const filter = {};

    if (type && ITEM_TYPES.includes(type)) {
      filter.type = type;
    }

    if (status && ITEM_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { location: regex }, { category: regex }];
    }

    const items = await Item.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all claims across the platform for admin verification
// @route   GET /api/admin/claims
// @access  Private (Admin only)
export const getAllClaims = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && CLAIM_STATUSES.includes(status)) {
      filter.status = status;
    }

    const claims = await Claim.find(filter)
      .populate('itemId', 'title category type location date image status userId')
      .populate('claimantId', 'name email')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an item's status as an administrator and log timeline event
// @route   PATCH /api/admin/items/:id/status
// @access  Private (Admin only)
export const adminUpdateItemStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID format.',
      });
    }

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item report not found.',
      });
    }

    const previousStatus = item.status;
    item.status = status;

    if (previousStatus !== status) {
      if (status === 'returned') {
        item.timeline.push({
          event: 'item_returned',
          message: 'Item marked as returned by administrator.',
          actor: req.user._id,
          createdAt: new Date(),
        });
      } else if (status === 'closed') {
        item.timeline.push({
          event: 'report_closed',
          message: 'Report closed by administrator.',
          actor: req.user._id,
          createdAt: new Date(),
        });
      }
    }

    await item.save();
    await item.populate('userId', 'name email');

    res.status(200).json({
      success: true,
      message: `Item status updated to ${status}.`,
      item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an inappropriate item report as an administrator
// @route   DELETE /api/admin/items/:id
// @access  Private (Admin only)
export const adminDeleteItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID format.',
      });
    }

    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item report not found.',
      });
    }

    const imageToDelete = item.image;
    await Claim.deleteMany({ itemId: item._id });
    await item.deleteOne();

    if (imageToDelete) {
      deleteUploadedFile(imageToDelete);
    }

    res.status(200).json({
      success: true,
      message: 'Item report and associated claims removed successfully.',
    });
  } catch (error) {
    next(error);
  }
};
