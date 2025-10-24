const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// Credit packages
const CREDIT_PACKAGES = {
  small: { credits: 10, price: 1000 }, // $10.00
  medium: { credits: 25, price: 2000 }, // $20.00
  large: { credits: 50, price: 3500 }, // $35.00
  xlarge: { credits: 100, price: 6000 } // $60.00
};

exports.getCreditPackages = (req, res) => {
  res.json({ packages: CREDIT_PACKAGES });
};

exports.purchaseCredits = async (req, res) => {
  try {
    const { packageType, paymentMethodId } = req.body;
    const userId = req.userId;

    const package = CREDIT_PACKAGES[packageType];
    if (!package) {
      return res.status(400).json({ error: 'Invalid package type' });
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: package.price,
      currency: 'usd',
      payment_method: paymentMethodId,
      confirm: true,
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'never'
      },
      metadata: {
        userId: userId.toString(),
        credits: package.credits.toString()
      }
    });

    if (paymentIntent.status === 'succeeded') {
      // Add credits to user
      const user = await User.findById(userId);
      user.credits += package.credits;
      await user.save();

      // Create transaction record
      const transaction = new Transaction({
        userId,
        type: 'purchase',
        credits: package.credits,
        amount: package.price,
        stripePaymentId: paymentIntent.id,
        description: `Purchased ${package.credits} credits`
      });
      await transaction.save();

      res.json({
        message: 'Credits purchased successfully',
        credits: package.credits,
        totalCredits: user.credits,
        transaction
      });
    } else {
      res.status(400).json({ error: 'Payment failed' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getTransactionHistory = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ transactions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserCredits = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json({ credits: user.credits });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
