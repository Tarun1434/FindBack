import User from '../models/User.js';
import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import { findMatchesForItem } from '../services/matchingService.js';

// @desc    Get personal dashboard statistics, possible matches, and recent activity
// @route   GET /api/dashboard/user
// @access  Private
export const getUserDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      userItems,
      myClaims,
      totalLostReports,
      totalFoundReports,
      activeReports,
      recoveredItems,
      pendingClaims,
      approvedClaims,
      rejectedClaims,
    ] = await Promise.all([
      Item.find({ userId }).sort({ createdAt: -1 }).limit(10),
      Claim.find({ claimantId: userId })
        .populate('itemId', 'title type category status location date image')
        .sort({ createdAt: -1 })
        .limit(10),
      Item.countDocuments({ userId, type: 'lost' }),
      Item.countDocuments({ userId, type: 'found' }),
      Item.countDocuments({ userId, status: { $in: ['open', 'matched', 'claimed'] } }),
      Item.countDocuments({ userId, status: { $in: ['returned', 'closed'] } }),
      Claim.countDocuments({ claimantId: userId, status: 'pending' }),
      Claim.countDocuments({ claimantId: userId, status: 'approved' }),
      Claim.countDocuments({ claimantId: userId, status: 'rejected' }),
    ]);

    const myFoundItemIds = userItems
      .filter((item) => item.type === 'found')
      .map((item) => item._id);

    const incomingPendingClaims = myFoundItemIds.length
      ? await Claim.countDocuments({ itemId: { $in: myFoundItemIds }, status: 'pending' })
      : 0;

    // Calculate live possible match counts for up to 5 active reports
    const activeUserItems = userItems
      .filter((item) => ['open', 'matched', 'claimed'].includes(item.status))
      .slice(0, 5);

    let possibleMatchesCount = 0;
    const possibleMatches = [];

    if (activeUserItems.length > 0) {
      const oppositeCandidates = await Item.find({
        status: { $in: ['open', 'matched', 'claimed'] },
        userId: { $ne: userId },
      }).select('title description category type image location date status');

      for (const report of activeUserItems) {
        const oppositeType = report.type === 'lost' ? 'found' : 'lost';
        const candidates = oppositeCandidates.filter((c) => c.type === oppositeType);
        const matches = findMatchesForItem(report, candidates, 5);
        possibleMatchesCount += matches.length;
        possibleMatches.push({
          report: {
            _id: report._id,
            title: report.title,
            type: report.type,
            category: report.category,
            status: report.status,
          },
          matchCount: matches.length,
          topMatch: matches[0] || null,
        });
      }
    }

    // Build unified recent activity / timeline feed (no private proof or emails exposed)
    const activity = [];

    for (const item of userItems) {
      const events =
        item.timeline && item.timeline.length > 0
          ? item.timeline
          : [
              {
                event: 'item_reported',
                message: `Reported ${item.type} item: ${item.title}`,
                createdAt: item.createdAt,
              },
            ];

      for (const evt of events) {
        activity.push({
          id: `${item._id}-${evt.event}-${new Date(evt.createdAt).getTime()}`,
          event: evt.event,
          message: `${item.title} — ${evt.message}`,
          itemId: item._id,
          createdAt: evt.createdAt,
        });
      }
    }

    for (const claim of myClaims) {
      if (!claim.itemId) continue;
      activity.push({
        id: `claim-${claim._id}-submitted`,
        event: 'claim_submitted',
        message: `You submitted a claim for ${claim.itemId.title}`,
        itemId: claim.itemId._id,
        createdAt: claim.createdAt,
      });

      if (claim.reviewedAt && claim.status !== 'pending') {
        activity.push({
          id: `claim-${claim._id}-${claim.status}`,
          event: claim.status === 'approved' ? 'claim_approved' : 'claim_rejected',
          message: `Your claim for ${claim.itemId.title} was ${claim.status}`,
          itemId: claim.itemId._id,
          createdAt: claim.reviewedAt,
        });
      }
    }

    const recentActivity = activity
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 12);

    res.status(200).json({
      success: true,
      stats: {
        totalLostReports,
        totalFoundReports,
        activeReports,
        recoveredItems,
        pendingClaims,
        approvedClaims,
        rejectedClaims,
        incomingPendingClaims,
        possibleMatchesCount,
      },
      possibleMatches,
      recentActivity,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get platform-wide admin dashboard statistics
// @route   GET /api/dashboard/admin
// @access  Private (Admin only)
export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalItems,
      totalLostItems,
      totalFoundItems,
      openItems,
      claimedItems,
      returnedItems,
      closedItems,
      totalClaims,
      pendingClaims,
      approvedClaims,
      rejectedClaims,
      recentPendingClaims,
      recentItems,
    ] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ type: 'lost' }),
      Item.countDocuments({ type: 'found' }),
      Item.countDocuments({ status: 'open' }),
      Item.countDocuments({ status: 'claimed' }),
      Item.countDocuments({ status: 'returned' }),
      Item.countDocuments({ status: 'closed' }),
      Claim.countDocuments(),
      Claim.countDocuments({ status: 'pending' }),
      Claim.countDocuments({ status: 'approved' }),
      Claim.countDocuments({ status: 'rejected' }),
      Claim.find({ status: 'pending' })
        .populate('itemId', 'title type category status location')
        .populate('claimantId', 'name email')
        .sort({ createdAt: -1 })
        .limit(5),
      Item.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalItems,
        totalLostItems,
        totalFoundItems,
        openItems,
        claimedItems,
        returnedItems,
        closedItems,
        totalClaims,
        pendingClaims,
        approvedClaims,
        rejectedClaims,
      },
      recentPendingClaims,
      recentItems,
    });
  } catch (error) {
    next(error);
  }
};
