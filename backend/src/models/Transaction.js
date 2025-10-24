const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['purchase', 'spend', 'refund'],
    required: true
  },
  credits: {
    type: Number,
    required: true
  },
  amount: {
    type: Number, // Amount in cents
    required: function() {
      return this.type === 'purchase';
    }
  },
  stripePaymentId: String,
  description: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Transaction', transactionSchema);
