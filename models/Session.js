const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  username: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50,
  },
  answers: {
    type: Map,
    of: String,
    default: {},
  },
  socialAnswer: {
    type: String,
    default: '',
  },
  imageArrangement: [{
    imageId: String,
    category: String,
    position: Number,
    url: String,
  }],
  currentStep: {
    type: Number,
    default: 1,
    min: 1,
    max: 10,
  },
  completedSteps: {
    type: [Number],
    default: [],
  },
  questionsVersion: {
    type: String,
    default: '',
  },
  metadata: {
    userAgent: String,
    startedAt: { type: Date, default: Date.now },
    completedAt: Date,
    country: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

sessionSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Session', sessionSchema);