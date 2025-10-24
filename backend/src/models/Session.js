const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  gymId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gym',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  date: {
    type: Date,
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  creditsCost: {
    type: Number,
    required: true
  },
  capacity: {
    type: Number,
    required: true
  },
  availableSlots: {
    type: Number,
    required: true
  },
  sessionType: {
    type: String,
    enum: ['group', 'personal', 'open-gym', 'class'],
    default: 'group'
  },
  instructor: String,
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Session', sessionSchema);
