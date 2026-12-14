const Item = require('../models/Item');
const User = require('../models/User');
const ClaimRequest = require('../models/ClaimRequest');
const asyncHandler = require('../utils/asyncHandler');
const { CATEGORIES } = require('../utils/constants');

// Makes sure every category appears in the chart data, even with zero items
const fillCategories = (rows) =>
  CATEGORIES.map((category) => {
    const row = rows.find((r) => r._id === category);
    return { category, count: row ? row.count : 0, value: row ? row.value : 0 };
  });

const sumGroup = { count: { $sum: 1 }, value: { $sum: '$estimatedValue' } };

// GET /api/stats/impact   (public) - powers the Home page Impact Meter
// The leaderboard is built only from real, completed handovers, so it stays empty
// until students actually start using the app.
const getImpactStats = asyncHandler(async (req, res) => {
  const claimed = { $match: { status: 'Claimed' } };

  const [totals, categoryRows, leaderRows, totalListings, availableItems, totalUsers] =
    await Promise.all([
      Item.aggregate([claimed, { $group: { _id: null, ...sumGroup } }]),
      Item.aggregate([claimed, { $group: { _id: '$category', ...sumGroup } }]),
      Item.aggregate([
        claimed,
        { $group: { _id: '$owner', itemsDonated: { $sum: 1 }, valueShared: { $sum: '$estimatedValue' } } },
        { $sort: { itemsDonated: -1, valueShared: -1 } },
        { $limit: 10 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        {
          $project: {
            _id: 0,
            userId: '$_id',
            name: '$user.name',
            department: '$user.department',
            itemsDonated: 1,
            valueShared: 1,
          },
        },
      ]),
      Item.countDocuments(),
      Item.countDocuments({ status: 'Available' }),
      User.countDocuments(),
    ]);

  res.json({
    itemsSaved: totals[0] ? totals[0].count : 0,
    moneySaved: totals[0] ? totals[0].value : 0,
    totalListings,
    availableItems,
    totalUsers,
    categoryBreakdown: fillCategories(categoryRows),
    leaderboard: leaderRows.map((row, index) => ({ rank: index + 1, ...row })),
  });
});

// GET /api/stats/me   (protected) - powers the personal dashboard
const getMyStats = asyncHandler(async (req, res) => {
  const me = req.user._id;

  const [donated, received, activeListings, pendingIncoming, sentByStatus, categoryRows] =
    await Promise.all([
      Item.aggregate([
        { $match: { owner: me, status: 'Claimed' } },
        { $group: { _id: null, ...sumGroup } },
      ]),
      Item.aggregate([{ $match: { claimedBy: me } }, { $group: { _id: null, ...sumGroup } }]),
      Item.countDocuments({ owner: me, status: 'Available' }),
      ClaimRequest.countDocuments({ owner: me, status: 'Pending' }),
      ClaimRequest.aggregate([
        { $match: { requester: me } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Item.aggregate([
        { $match: { status: 'Claimed', $or: [{ owner: me }, { claimedBy: me }] } },
        { $group: { _id: '$category', ...sumGroup } },
      ]),
    ]);

  const sent = { Pending: 0, Approved: 0, Rejected: 0 };
  sentByStatus.forEach((row) => {
    sent[row._id] = row.count;
  });

  res.json({
    itemsDonated: donated[0] ? donated[0].count : 0,
    valueDonated: donated[0] ? donated[0].value : 0,
    itemsReceived: received[0] ? received[0].count : 0,
    moneySaved: received[0] ? received[0].value : 0,
    activeListings,
    pendingIncomingRequests: pendingIncoming,
    sentRequests: sent,
    categoryBreakdown: fillCategories(categoryRows),
  });
});

module.exports = { getImpactStats, getMyStats };
