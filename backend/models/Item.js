const mongoose = require('mongoose');

const { CATEGORIES, CONDITIONS, TYPES, STATUSES } = require('../utils/constants');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: 'Invalid category' },
      required: [true, 'Category is required'],
    },
    condition: {
      type: String,
      enum: { values: CONDITIONS, message: 'Invalid condition' },
      required: [true, 'Condition is required'],
    },
    type: {
      type: String,
      enum: { values: TYPES, message: 'Invalid listing type' },
      required: [true, 'Listing type is required'],
    },
    estimatedValue: {
      type: Number,
      required: [true, 'Estimated value (PKR) is required'],
      min: [0, 'Estimated value cannot be negative'],
    },
    pickupLocation: {
      type: String,
      required: [true, 'Pickup location is required'],
      trim: true,
      maxlength: [120, 'Pickup location cannot exceed 120 characters'],
    },
    image: {
      type: String,
      required: [true, 'A photo of the item is required'],
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'Available',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    claimedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

itemSchema.index({ title: 'text', description: 'text' });
itemSchema.index({ status: 1, category: 1, condition: 1 });
itemSchema.index({ owner: 1 });

module.exports = mongoose.model('Item', itemSchema);
