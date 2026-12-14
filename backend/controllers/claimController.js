const mongoose = require('mongoose');
const Item = require('../models/Item');
const ClaimRequest = require('../models/ClaimRequest');
const asyncHandler = require('../utils/asyncHandler');
const { CLAIM_STATUSES } = require('../utils/constants');

const ITEM_FIELDS = 'title image category condition type estimatedValue pickupLocation status';
const USER_FIELDS = 'name department semester contact';

const POPULATE = [
  { path: 'item', select: ITEM_FIELDS },
  { path: 'requester', select: USER_FIELDS },
  { path: 'owner', select: USER_FIELDS },
];

const isId = (v) => typeof v === 'string' && mongoose.isValidObjectId(v);

// Converts a claim to a plain object. The other party's contact details are only
// included once the request has been approved.
const sanitizeClaim = (claim, viewerId) => {
  const obj = claim.toObject();
  ['requester', 'owner'].forEach((key) => {
    const u = obj[key];
    if (!u || !u._id) return;
    if (String(u._id) !== String(viewerId) && obj.status !== 'Approved') {
      delete u.contact;
    }
  });
  return obj;
};

// POST /api/claims   { itemId, message, swapOffer }
const createClaim = asyncHandler(async (req, res) => {
  const { itemId, message, swapOffer } = req.body;

  if (!isId(itemId)) {
    res.status(400);
    throw new Error('A valid item id is required');
  }

  const item = await Item.findById(itemId);
  if (!item) {
    res.status(404);
    throw new Error('Item not found');
  }
  if (item.status !== 'Available') {
    res.status(400);
    throw new Error('This item is no longer available');
  }
  if (String(item.owner) === String(req.user._id)) {
    res.status(400);
    throw new Error('You cannot request your own item');
  }

  const existing = await ClaimRequest.findOne({ item: item._id, requester: req.user._id });
  if (existing) {
    res.status(409);
    throw new Error('You have already sent a request for this item');
  }

  const claim = await ClaimRequest.create({
    item: item._id,
    requester: req.user._id,
    owner: item.owner,
    message,
    swapOffer: typeof swapOffer === 'string' ? swapOffer : '',
  });

  await claim.populate(POPULATE);
  res.status(201).json({ claim: sanitizeClaim(claim, req.user._id) });
});

const listClaims = (field) =>
  asyncHandler(async (req, res) => {
    const filter = { [field]: req.user._id };
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    if (CLAIM_STATUSES.includes(status)) filter.status = status;

    const claims = await ClaimRequest.find(filter).sort({ createdAt: -1 }).populate(POPULATE);
    res.json({ claims: claims.map((c) => sanitizeClaim(c, req.user._id)) });
  });

// GET /api/claims/received   - "My Requests" dashboard for donors/owners
const getReceivedClaims = listClaims('owner');

// GET /api/claims/sent       - requests I made
const getSentClaims = listClaims('requester');

const loadOwnedPendingClaim = async (req, res) => {
  const claim = await ClaimRequest.findById(req.params.id);
  if (!claim) {
    res.status(404);
    throw new Error('Request not found');
  }
  if (String(claim.owner) !== String(req.user._id)) {
    res.status(403);
    throw new Error('Only the item owner can respond to this request');
  }
  if (claim.status !== 'Pending') {
    res.status(400);
    throw new Error(`This request has already been ${claim.status.toLowerCase()}`);
  }
  return claim;
};

// PATCH /api/claims/:id/approve
const approveClaim = asyncHandler(async (req, res) => {
  const claim = await loadOwnedPendingClaim(req, res);
  const now = new Date();

  // Atomic guard: only flips the item if it is still Available
  const item = await Item.findOneAndUpdate(
    { _id: claim.item, status: 'Available' },
    { status: 'Claimed', claimedBy: claim.requester, claimedAt: now },
    { new: true }
  );
  if (!item) {
    res.status(400);
    throw new Error('This item is no longer available');
  }

  claim.status = 'Approved';
  claim.respondedAt = now;
  await claim.save();

  // Any other pending requests for the same item are automatically rejected
  await ClaimRequest.updateMany(
    { item: item._id, _id: { $ne: claim._id }, status: 'Pending' },
    { status: 'Rejected', respondedAt: now }
  );

  await claim.populate(POPULATE);
  res.json({
    message: 'Request approved. Contact details are now shared for the campus handover.',
    claim: sanitizeClaim(claim, req.user._id),
  });
});

// PATCH /api/claims/:id/reject
const rejectClaim = asyncHandler(async (req, res) => {
  const claim = await loadOwnedPendingClaim(req, res);

  claim.status = 'Rejected';
  claim.respondedAt = new Date();
  await claim.save();

  await claim.populate(POPULATE);
  res.json({ message: 'Request rejected', claim: sanitizeClaim(claim, req.user._id) });
});

// DELETE /api/claims/:id   - requester cancels their own pending request
const cancelClaim = asyncHandler(async (req, res) => {
  const claim = await ClaimRequest.findById(req.params.id);
  if (!claim) {
    res.status(404);
    throw new Error('Request not found');
  }
  if (String(claim.requester) !== String(req.user._id)) {
    res.status(403);
    throw new Error('You can only cancel your own requests');
  }
  if (claim.status !== 'Pending') {
    res.status(400);
    throw new Error('Only pending requests can be cancelled');
  }

  await claim.deleteOne();
  res.json({ message: 'Request cancelled' });
});

module.exports = {
  createClaim,
  getReceivedClaims,
  getSentClaims,
  approveClaim,
  rejectClaim,
  cancelClaim,
};
