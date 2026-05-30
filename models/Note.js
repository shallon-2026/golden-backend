const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  content: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    enum: ['note', 'document', 'list'],
    default: 'note',
  },
  tags: [String],
  color: {
    type: String,
    default: '#D4AF37',
  },
  isPinned: {
    type: Boolean,
    default: false,
  },
  isArchived: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Note', noteSchema);