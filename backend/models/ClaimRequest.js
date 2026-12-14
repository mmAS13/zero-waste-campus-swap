const mongoose = require('mongoose');

const claimRequestSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: {
      type: String,
      required: [true, 'Please include a short message or swap offer'],
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
    },
    swapOffer: {
      type: String,
      trim: true,
      maxlength: [200, 'Swap offer cannot exceed 200 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// A user can only have one request per item
claimRequestSchema.index({ item: 1, requester: 1 }, { unique: true });
claimRequestSchema.index({ owner: 1, status: 1 });
claimRequestSchema.index({ requester: 1 });

module.exports = mongoose.model('ClaimRequest', claimRequestSchema);
