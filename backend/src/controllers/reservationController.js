const Reservation = require('../models/Reservation');
const Session = require('../models/Session');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

exports.createReservation = async (req, res) => {
  const mongoSession = await mongoose.startSession();
  mongoSession.startTransaction();

  try {
    const { sessionId } = req.body;
    const userId = req.userId;

    // Get session details
    const session = await Session.findById(sessionId).session(mongoSession);
    if (!session) {
      await mongoSession.abortTransaction();
      return res.status(404).json({ error: 'Session not found' });
    }

    if (!session.isActive) {
      await mongoSession.abortTransaction();
      return res.status(400).json({ error: 'Session is not active' });
    }

    if (session.availableSlots <= 0) {
      await mongoSession.abortTransaction();
      return res.status(400).json({ error: 'No available slots' });
    }

    // Get user and check credits
    const user = await User.findById(userId).session(mongoSession);
    if (user.credits < session.creditsCost) {
      await mongoSession.abortTransaction();
      return res.status(400).json({ error: 'Insufficient credits' });
    }

    // Check if user already has a reservation for this session
    const existingReservation = await Reservation.findOne({
      userId,
      sessionId,
      status: 'confirmed'
    }).session(mongoSession);

    if (existingReservation) {
      await mongoSession.abortTransaction();
      return res.status(400).json({ error: 'Already reserved this session' });
    }

    // Create reservation
    const reservation = new Reservation({
      userId,
      sessionId,
      gymId: session.gymId,
      creditsUsed: session.creditsCost
    });

    // Deduct credits from user
    user.credits -= session.creditsCost;
    await user.save({ session: mongoSession });

    // Reduce available slots
    session.availableSlots -= 1;
    await session.save({ session: mongoSession });

    // Create transaction record
    const transaction = new Transaction({
      userId,
      type: 'spend',
      credits: session.creditsCost,
      description: `Reservation for ${session.title}`
    });

    await reservation.save({ session: mongoSession });
    await transaction.save({ session: mongoSession });

    await mongoSession.commitTransaction();

    res.status(201).json({
      message: 'Reservation created successfully',
      reservation,
      remainingCredits: user.credits
    });
  } catch (error) {
    await mongoSession.abortTransaction();
    res.status(500).json({ error: error.message });
  } finally {
    mongoSession.endSession();
  }
};

exports.getUserReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ userId: req.userId })
      .populate('sessionId')
      .populate('gymId', 'name address')
      .sort({ reservedAt: -1 });

    res.json({ reservations });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.cancelReservation = async (req, res) => {
  const mongoSession = await mongoose.startSession();
  mongoSession.startTransaction();

  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('sessionId')
      .session(mongoSession);

    if (!reservation) {
      await mongoSession.abortTransaction();
      return res.status(404).json({ error: 'Reservation not found' });
    }

    if (reservation.userId.toString() !== req.userId.toString()) {
      await mongoSession.abortTransaction();
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (reservation.status === 'cancelled') {
      await mongoSession.abortTransaction();
      return res.status(400).json({ error: 'Reservation already cancelled' });
    }

    // Refund credits to user
    const user = await User.findById(req.userId).session(mongoSession);
    user.credits += reservation.creditsUsed;
    await user.save({ session: mongoSession });

    // Increase available slots
    const session = await Session.findById(reservation.sessionId).session(mongoSession);
    session.availableSlots += 1;
    await session.save({ session: mongoSession });

    // Update reservation status
    reservation.status = 'cancelled';
    reservation.cancelledAt = new Date();
    await reservation.save({ session: mongoSession });

    // Create refund transaction
    const transaction = new Transaction({
      userId: req.userId,
      type: 'refund',
      credits: reservation.creditsUsed,
      description: `Refund for cancelled reservation`
    });
    await transaction.save({ session: mongoSession });

    await mongoSession.commitTransaction();

    res.json({
      message: 'Reservation cancelled successfully',
      refundedCredits: reservation.creditsUsed,
      currentCredits: user.credits
    });
  } catch (error) {
    await mongoSession.abortTransaction();
    res.status(500).json({ error: error.message });
  } finally {
    mongoSession.endSession();
  }
};
