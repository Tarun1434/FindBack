import mongoose from 'mongoose';
import Item, { ITEM_CATEGORIES, ITEM_STATUSES, ITEM_TYPES } from '../models/Item.js';
import Claim from '../models/Claim.js';
import { deleteUploadedFile } from '../middleware/uploadMiddleware.js';
import { findMatchesForItem, findDuplicateCandidates } from '../services/matchingService.js';

// Escape special regex characters to prevent ReDoS / unintended regex injection
const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORT_OPTIONS = {
  latest: { date: -1, createdAt: -1 },
  oldest: { date: 1, createdAt: 1 },
  newest_reported: { createdAt: -1 },
};

// @desc    Create a new lost or found item report
// @route   POST /api/items
// @access  Private
export const createItem = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      type,
      location,
      date,
      identifyingDetails,
    } = req.body;

    const image = req.file ? `/uploads/${req.file.filename}` : '';

    const item = await Item.create({
      title,
      description,
      category,
      type,
      location,
      date: new Date(date),
      image,
      identifyingDetails: identifyingDetails || '',
      userId: req.user._id,
      timeline: [
        {
          event: 'item_reported',
          message: `${type === 'lost' ? 'Lost' : 'Found'} item reported.`,
          actor: req.user._id,
          createdAt: new Date(),
        },
      ],
    });

    await item.populate('userId', 'name');

    res.status(201).json({
      success: true,
      message: `${type === 'lost' ? 'Lost' : 'Found'} item report created successfully.`,
      item: {
        ...item.toJSON(),
        identifyingDetails: item.identifyingDetails,
        canEdit: true,
      },
    });
  } catch (error) {
    // Clean up orphaned file if database write fails
    if (req.file) {
      deleteUploadedFile(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
};

// @desc    Get all item reports with search, filtering, sorting, and pagination
// @route   GET /api/items
// @access  Public (never exposes identifyingDetails)
export const getItems = async (req, res, next) => {
  try {
    const {
      type,
      category,
      location,
      search,
      status,
      sort = 'latest',
      page = '1',
      limit = '9',
    } = req.query;

    const filter = {};

    if (type && ITEM_TYPES.includes(type)) {
      filter.type = type;
    }

    if (category && ITEM_CATEGORIES.includes(category)) {
      filter.category = category;
    }

    if (status && ITEM_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (location && location.trim()) {
      filter.location = new RegExp(escapeRegex(location.trim()), 'i');
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { location: searchRegex },
      ];
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 9, 1), 50);
    const skip = (pageNum - 1) * limitNum;
    const sortBy = SORT_OPTIONS[sort] || SORT_OPTIONS.latest;

    const [items, total] = await Promise.all([
      Item.find(filter)
        .populate('userId', 'name')
        .sort(sortBy)
        .skip(skip)
        .limit(limitNum),
      Item.countDocuments(filter),
    ]);

    const totalPages = Math.max(Math.ceil(total / limitNum), 1);

    res.status(200).json({
      success: true,
      items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reports created by the authenticated user
// @route   GET /api/items/my-reports
// @access  Private
export const getMyReports = async (req, res, next) => {
  try {
    const { type, category, status, search, page = '1', limit = '20' } = req.query;

    const filter = { userId: req.user._id };

    if (type && ITEM_TYPES.includes(type)) {
      filter.type = type;
    }

    if (category && ITEM_CATEGORIES.includes(category)) {
      filter.category = category;
    }

    if (status && ITEM_STATUSES.includes(status)) {
      filter.status = status;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { location: searchRegex },
      ];
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);
    const skip = (pageNum - 1) * limitNum;

    // Owner is allowed to view their own private identifyingDetails
    const [items, total] = await Promise.all([
      Item.find(filter)
        .select('+identifyingDetails')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Item.countDocuments(filter),
    ]);

    const totalPages = Math.max(Math.ceil(total / limitNum), 1);

    res.status(200).json({
      success: true,
      items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single item report by ID
// @route   GET /api/items/:id
// @access  Public (identifyingDetails only returned to owner or admin)
export const getItemById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID format.',
      });
    }

    const item = await Item.findById(id)
      .select('+identifyingDetails')
      .populate('userId', 'name')
      .populate('timeline.actor', 'name');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item report not found.',
      });
    }

    const ownerId = item.userId?._id?.toString();
    const isOwnerOrAdmin = Boolean(
      req.user && (req.user._id.toString() === ownerId || req.user.role === 'admin')
    );

    const itemData = item.toJSON();

    // Never expose private identifying details to guests or other users
    if (!isOwnerOrAdmin) {
      delete itemData.identifyingDetails;
    }

    // Ensure legacy items created before Phase 5 still show an initial reported event
    if (!itemData.timeline || itemData.timeline.length === 0) {
      itemData.timeline = [
        {
          event: 'item_reported',
          message: `${itemData.type === 'lost' ? 'Lost' : 'Found'} item reported.`,
          actor: itemData.userId ? { _id: itemData.userId._id, name: itemData.userId.name } : null,
          createdAt: itemData.createdAt,
        },
      ];
    }

    // If a logged-in non-owner user has already submitted a claim on this item, show them ONLY their own claim summary
    let myClaim = null;
    if (req.user && !isOwnerOrAdmin) {
      myClaim = await Claim.findOne({ itemId: item._id, claimantId: req.user._id })
        .select('status proofDescription supportingInfo reviewNote createdAt reviewedAt')
        .populate('reviewedBy', 'name');
    }

    res.status(200).json({
      success: true,
      item: {
        ...itemData,
        canEdit: isOwnerOrAdmin,
        myClaim,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an item report (owner or admin only)
// @route   PUT /api/items/:id
// @access  Private
export const updateItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      if (req.file) deleteUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID format.',
      });
    }

    const item = await Item.findById(id).select('+identifyingDetails');

    if (!item) {
      if (req.file) deleteUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(404).json({
        success: false,
        message: 'Item report not found.',
      });
    }

    const isOwner = item.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      if (req.file) deleteUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only edit your own reports.',
      });
    }

    // Prevent changing report type once ownership claims exist for the item
    if (req.body.type !== undefined && req.body.type !== item.type) {
      const claimCount = await Claim.countDocuments({ itemId: item._id });
      if (claimCount > 0) {
        if (req.file) deleteUploadedFile(`/uploads/${req.file.filename}`);
        return res.status(400).json({
          success: false,
          message: 'Cannot change report type after ownership claims have been submitted.',
        });
      }
    }

    const previousStatus = item.status;

    const allowedFields = [
      'title',
      'description',
      'category',
      'type',
      'location',
      'identifyingDetails',
      'status',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        item[field] = req.body[field];
      }
    });

    if (req.body.status !== undefined && req.body.status !== previousStatus) {
      if (req.body.status === 'returned') {
        item.timeline.push({
          event: 'item_returned',
          message: `Item marked as returned by ${isAdmin ? 'administrator' : 'item reporter'}.`,
          actor: req.user._id,
          createdAt: new Date(),
        });
      } else if (req.body.status === 'closed') {
        item.timeline.push({
          event: 'report_closed',
          message: `Report closed by ${isAdmin ? 'administrator' : 'item reporter'}.`,
          actor: req.user._id,
          createdAt: new Date(),
        });
      }
    }

    if (req.body.date !== undefined) {
      item.date = new Date(req.body.date);
    }

    const oldImage = item.image;
    let shouldDeleteOldImage = false;

    if (req.file) {
      item.image = `/uploads/${req.file.filename}`;
      shouldDeleteOldImage = Boolean(oldImage);
    } else if (req.body.removeImage === 'true' || req.body.removeImage === true) {
      item.image = '';
      shouldDeleteOldImage = Boolean(oldImage);
    }

    const updatedItem = await item.save();
    await updatedItem.populate([
      { path: 'userId', select: 'name' },
      { path: 'timeline.actor', select: 'name' },
    ]);

    if (shouldDeleteOldImage) {
      deleteUploadedFile(oldImage);
    }

    res.status(200).json({
      success: true,
      message: 'Item report updated successfully.',
      item: {
        ...updatedItem.toJSON(),
        canEdit: true,
      },
    });
  } catch (error) {
    if (req.file) {
      deleteUploadedFile(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
};

// @desc    Delete an item report (owner or admin only)
// @route   DELETE /api/items/:id
// @access  Private
export const deleteItem = async (req, res, next) => {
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

    const isOwner = item.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only delete your own reports.',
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
      message: 'Item report deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get rule-based possible matches for an item report
// @route   GET /api/items/matches/:itemId
// @access  Private (item owner or admin only)
export const getItemMatches = async (req, res, next) => {
  try {
    const { itemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID format.',
      });
    }

    const sourceItem = await Item.findById(itemId);

    if (!sourceItem) {
      return res.status(404).json({
        success: false,
        message: 'Item report not found.',
      });
    }

    const isOwner = sourceItem.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only view match suggestions for your own reports.',
      });
    }

    const oppositeType = sourceItem.type === 'lost' ? 'found' : 'lost';

    // Query only public fields (never identifyingDetails) of active opposite-type reports
    const candidates = await Item.find({
      _id: { $ne: sourceItem._id },
      type: oppositeType,
      status: { $in: ['open', 'matched', 'claimed'] },
    }).select('title description category type image location date status');

    const matches = findMatchesForItem(sourceItem, candidates, 10);

    res.status(200).json({
      success: true,
      sourceItem: {
        _id: sourceItem._id,
        title: sourceItem.title,
        category: sourceItem.category,
        type: sourceItem.type,
        location: sourceItem.location,
        date: sourceItem.date,
        image: sourceItem.image,
        status: sourceItem.status,
      },
      note: 'Match scores are rule-based suggestions only and do not confirm ownership.',
      count: matches.length,
      matches,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check for potentially duplicate reports before creating a new report
// @route   POST /api/items/check-duplicates
// @access  Private
export const checkDuplicateReports = async (req, res, next) => {
  try {
    const { title, category, type, location, date } = req.body;

    // Fetch public fields of recent active reports of the same type
    const existingItems = await Item.find({
      type,
      status: { $in: ['open', 'matched', 'claimed'] },
    })
      .select('title category type location date image status')
      .sort({ createdAt: -1 })
      .limit(100);

    const duplicates = findDuplicateCandidates(
      { title, category, type, location, date },
      existingItems
    );

    res.status(200).json({
      success: true,
      hasDuplicates: duplicates.length > 0,
      count: duplicates.length,
      duplicates,
    });
  } catch (error) {
    next(error);
  }
};
