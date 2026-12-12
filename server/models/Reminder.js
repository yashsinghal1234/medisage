const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    default: 'Lab Recheck',
    trim: true,
  },
  facility: {
    type: String,
    default: 'Primary Clinical Center',
    trim: true,
  },
  physician: {
    type: String,
    default: 'Attending Physician',
    trim: true,
  },
  dueDate: {
    type: String,
    required: true,
  },
  daysRemaining: {
    type: Number,
    default: 0,
  },
  urgency: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium',
  },
  status: {
    type: String,
    enum: ['pending', 'booked', 'completed'],
    default: 'pending',
  },
  clinicalRationale: {
    type: String,
    default: 'Recommended surveillance interval.',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Reminder', reminderSchema);
