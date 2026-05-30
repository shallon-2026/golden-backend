const mongoose = require('mongoose');

const pendingWishSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
  },
  senderName: {
    type: String,
    required: true,
  },
  wish: {
    type: String,
    required: true,
  },
  recipients: [String],
  attempts: {
    type: Number,
    default: 0,
  },
  lastAttemptAt: Date,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('PendingWish', pendingWishSchema);