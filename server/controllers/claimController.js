import mongoose from 'mongoose';
import Claim from '../models/Claim.js';
import Item from '../models/Item.js';

// @desc    Submit an ownership claim for a found item
// @route   POST /api/claims
// @access  Private
export const createClaim = async (req, res, next) => {
  try {
    const { itemId, proofDescription, supportingInfo } = req.body;

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item report not found.',
      });
    }

    if (item.type !== 'found') {
      return res.status(400).json({
        success: false,
        message: 'Ownership claims can only be submitted for found items.',
      });
    }

    if (item.userId.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You cannot submit an ownership claim for your own report.',
      });
    }

    if (['returned', 'closed'].includes(item.status)) {
      return res.status(400).json({
        success: false,
        message: 'This item report is already closed and no longer accepts claims.',
      });
    }

    const approvedClaim = await Claim.findOne({ itemId: item._id, status: 'approved' });
    if (approvedClaim) {
      return res.status(409).json({
        success: false,
        message: 'This item already has an approved ownership claim.',
      });
    }

    // Force initial status to 'pending' regardless of client input
    const claim = await Claim.create({
      itemId: item._id,
      claimantId: req.user._id,
      proofDescription,
      supportingInfo: supportingInfo || '',
      status: 'pending',
    });

    // Append server-controlled event to recovery timeline (never exposes proof or claimant email)
    await Item.updateOne(
      { _id: item._id },
      {
        $push: {
          timeline: {
            event: 'claim_submitted',
            message: 'An ownership claim was submitted for verification.',
            actor: req.user._id,
            createdAt: claim.createdAt,
          },
        },
      }
    );

    await claim.populate('itemId', 'title category type location date image status');

    res.status(201).json({
      success: true,
      message: 'Ownership claim submitted successfully and is pending review.',
      claim,
    });
  } catch (error) {
    // Handle duplicate claim unique index ({ itemId, claimantId })
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted a claim for this item.',
      });
    }
    next(error);
  }
};

// @desc    Get claims submitted by the authenticated user
// @route   GET /api/claims/my-claims
// @access  Private
export const getMyClaims = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { claimantId: req.user._id };

    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      filter.status = status;
    }

    const claims = await Claim.find(filter)
      .populate('itemId', 'title category type location date image status')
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

// @desc    Get all claims for a specific item (owner or admin only)
// @route   GET /api/claims/item/:itemId
// @access  Private (item owner or admin)
export const getClaimsForItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID format.',
      });
    }

    const item = await Item.findById(itemId);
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
        message: 'Forbidden. Only the item reporter or an administrator can view claim evidence.',
      });
    }

    const claimantFields = isAdmin ? 'name email' : 'name';

    const claims = await Claim.find({ itemId: item._id })
      .populate('claimantId', claimantFields)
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

// @desc    Approve or reject a pending ownership claim (atomic status update)
// @route   PATCH /api/claims/:id/status
// @access  Private (item owner or admin)
export const updateClaimStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, reviewNote = '' } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid claim ID format.',
      });
    }

    const existingClaim = await Claim.findById(id);
    if (!existingClaim) {
      return res.status(404).json({
        success: false,
        message: 'Claim not found.',
      });
    }

    const item = await Item.findById(existingClaim.itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Associated item report not found.',
      });
    }

    const isOwner = item.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Only the item reporter or an administrator can review claims.',
      });
    }

    // Prevent a claimant from approving/rejecting their own claim
    if (existingClaim.claimantId.toString() === req.user._id.toString() && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You cannot review your own claim.',
      });
    }

    if (status === 'approved') {
      const alreadyApproved = await Claim.findOne({
        itemId: item._id,
        status: 'approved',
      });
      if (alreadyApproved) {
        return res.status(409).json({
          success: false,
          message: 'Only one approved claim is permitted per item.',
        });
      }
    }

    const now = new Date();

    // Atomic transition: only updates if the claim is STILL pending
    let updatedClaim;
    try {
      updatedClaim = await Claim.findOneAndUpdate(
        { _id: id, status: 'pending' },
        {
          $set: {
            status,
            reviewNote,
            reviewedBy: req.user._id,
            reviewedAt: now,
          },
        },
        { new: true }
      );
    } catch (err) {
      // Partial unique index safety net for concurrent approval requests
      if (err.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'Only one approved claim is permitted per item.',
        });
      }
      throw err;
    }

    if (!updatedClaim) {
      return res.status(409).json({
        success: false,
        message: 'This claim has already been reviewed and cannot be changed.',
      });
    }

    if (status === 'approved') {
      // Reject all remaining pending claims for this item
      await Claim.updateMany(
        { itemId: item._id, _id: { $ne: updatedClaim._id }, status: 'pending' },
        {
          $set: {
            status: 'rejected',
            reviewNote: 'Another ownership claim was approved for this item.',
            reviewedBy: req.user._id,
            reviewedAt: now,
          },
        }
      );

      await Item.updateOne(
        { _id: item._id },
        {
          $set: { status: 'claimed' },
          $push: {
            timeline: {
              event: 'claim_approved',
              message: `Ownership claim approved by ${isAdmin ? 'administrator' : 'item reporter'}. Item marked as claimed.`,
              actor: req.user._id,
              createdAt: now,
            },
          },
        }
      );
    } else {
      await Item.updateOne(
        { _id: item._id },
        {
          $push: {
            timeline: {
              event: 'claim_rejected',
              message: `An ownership claim was rejected by ${isAdmin ? 'administrator' : 'item reporter'}.`,
              actor: req.user._id,
              createdAt: now,
            },
          },
        }
      );
    }

    await updatedClaim.populate([
      { path: 'claimantId', select: isAdmin ? 'name email' : 'name' },
      { path: 'reviewedBy', select: 'name' },
      { path: 'itemId', select: 'title type category status location date' },
    ]);

    res.status(200).json({
      success: true,
      message: `Claim ${status} successfully.`,
      claim: updatedClaim,
    });
  } catch (error) {
    next(error);
  }
};
