const fs = require('fs');
const path = require('path');
const Item = require('../models/Item');
const User = require('../models/User');
const ClaimRequest = require('../models/ClaimRequest');
const asyncHandler = require('../utils/asyncHandler');
const { CATEGORIES, CONDITIONS, TYPES, STATUSES } = require('../utils/constants');

const OWNER_FIELDS = 'name department semester';
const CONTACT_FIELDS = 'name department semester contact';

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  value_high: { estimatedValue: -1 },
  value_low: { estimatedValue: 1 },
};

const str = (v) => (typeof v === 'string' ? v.trim() : '');
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const removeImageFile = (imagePath) => {
  if (!imagePath || !imagePath.startsWith('/uploads/')) return;
  const filePath = path.join(__dirname, '..', imagePath);
  fs.unlink(filePath, () => {});
};

const uploadedPath = (req) => (req.file ? `/uploads/${req.file.filename}` : '');

// GET /api/items/meta
const getMeta = (req, res) => {
  res.json({
    categories: CATEGORIES,
    conditions: CONDITIONS,
    types: TYPES,
    statuses: STATUSES,
  });
};

// GET /api/items?search=&category=&condition=&status=&type=&sort=&page=&limit=
const getItems = asyncHandler(async (req, res) => {
  const search = str(req.query.search);
  const category = str(req.query.category);
  const condition = str(req.query.condition);
  const status = str(req.query.status);
  const type = str(req.query.type);
  const sort = SORTS[str(req.query.sort)] || SORTS.newest;

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);

  const filter = {};
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: rx }, { description: rx }];
  }
  if (CATEGORIES.includes(category)) filter.category = category;
  if (CONDITIONS.includes(condition)) filter.condition = condition;
  if (STATUSES.includes(status)) filter.status = status;
  if (TYPES.includes(type)) filter.type = type;

  const [items, total] = await Promise.all([
    Item.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('owner', OWNER_FIELDS),
    Item.countDocuments(filter),
  ]);

  res.json({
    items,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
    total,
  });
});

// GET /api/items/mine   (protected)
const getMyItems = asyncHandler(async (req, res) => {
  const items = await Item.find({ owner: req.user._id })
    .sort({ createdAt: -1 })
    .populate('claimedBy', 'name')
    .lean();

  const pending = await ClaimRequest.aggregate([
    { $match: { owner: req.user._id, status: 'Pending' } },
    { $group: { _id: '$item', count: { $sum: 1 } } },
  ]);
  const pendingMap = Object.fromEntries(pending.map((p) => [String(p._id), p.count]));

  items.forEach((item) => {
    item.pendingRequests = pendingMap[String(item._id)] || 0;
  });

  res.json({ items });
});

// GET /api/items/:id   (public, richer when logged in)
const getItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id)
    .populate('owner', OWNER_FIELDS)
    .populate('claimedBy', 'name');

  if (!item) {
    res.status(404);
    throw new Error('Item not found');
  }

  let myRequest = null;
  let handover = null;
  let pendingRequests = 0;

  if (req.user) {
    const me = String(req.user._id);
    const isOwner = String(item.owner._id) === me;

    if (isOwner) {
      pendingRequests = await ClaimRequest.countDocuments({ item: item._id, status: 'Pending' });
    } else {
      myRequest = await ClaimRequest.findOne({ item: item._id, requester: req.user._id }).select(
        'status message swapOffer createdAt'
      );
    }

    // Contact details are only revealed to the two parties of an approved handover
    if (item.status === 'Claimed' && item.claimedBy) {
      const claimerId = String(item.claimedBy._id);
      if (isOwner) {
        handover = {
          role: 'donor',
          counterpart: await User.findById(claimerId).select(CONTACT_FIELDS),
        };
      } else if (claimerId === me) {
        handover = {
          role: 'receiver',
          counterpart: await User.findById(item.owner._id).select(CONTACT_FIELDS),
        };
      }
    }
  }

  res.json({ item, myRequest, handover, pendingRequests });
});

// POST /api/items   (protected, multipart/form-data)
const createItem = asyncHandler(async (req, res) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please upload a photo of the item');
    }

    const { title, description, category, condition, type, estimatedValue, pickupLocation } =
      req.body;

    const item = await Item.create({
      title,
      description,
      category,
      condition,
      type,
      estimatedValue,
      pickupLocation,
      image: uploadedPath(req),
      owner: req.user._id,
    });

    await item.populate('owner', OWNER_FIELDS);
    res.status(201).json({ item });
  } catch (err) {
    removeImageFile(uploadedPath(req));
    throw err;
  }
});

// PUT /api/items/:id   (protected, owner only, multipart/form-data)
const updateItem = asyncHandler(async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      res.status(404);
      throw new Error('Item not found');
    }
    if (String(item.owner) !== String(req.user._id)) {
      res.status(403);
      throw new Error('You can only edit your own listings');
    }
    if (item.status !== 'Available') {
      res.status(400);
      throw new Error('Claimed items can no longer be edited');
    }

    const editable = [
      'title',
      'description',
      'category',
      'condition',
      'type',
      'estimatedValue',
      'pickupLocation',
    ];
    editable.forEach((field) => {
      if (req.body[field] !== undefined) item[field] = req.body[field];
    });

    // The photo is mandatory, so it can only be replaced, never removed
    let oldImage = '';
    if (req.file) {
      oldImage = item.image;
      item.image = uploadedPath(req);
    }

    await item.save();
    if (oldImage) removeImageFile(oldImage);

    await item.populate('owner', OWNER_FIELDS);
    res.json({ item });
  } catch (err) {
    removeImageFile(uploadedPath(req));
    throw err;
  }
});

// DELETE /api/items/:id   (protected, owner only)
const deleteItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error('Item not found');
  }
  if (String(item.owner) !== String(req.user._id)) {
    res.status(403);
    throw new Error('You can only delete your own listings');
  }
  if (item.status === 'Claimed') {
    res.status(400);
    throw new Error('Claimed items are part of campus impact history and cannot be deleted');
  }

  await ClaimRequest.deleteMany({ item: item._id });
  await item.deleteOne();
  removeImageFile(item.image);

  res.json({ message: 'Item deleted' });
});

module.exports = { getMeta, getItems, getMyItems, getItem, createItem, updateItem, deleteItem };
