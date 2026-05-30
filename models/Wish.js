const mongoose = require('mongoose');

const wishSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    index: true,
  },
  senderName: {
    type: String,
    required: true,
    trim: true,
  },
  wish: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000,
  },
  recipients: [{
    type: String,
  }],
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed', 'queued_offline'],
    default: 'pending',
  },
  sentAt: Date,
  error: String,
  retryCount: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Wish', wishSchema);