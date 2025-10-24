const Session = require('../models/Session');
const Gym = require('../models/Gym');

exports.createSession = async (req, res) => {
  try {
    const { gymId, title, description, date, startTime, endTime, creditsCost, capacity, sessionType, instructor } = req.body;

    // Verify gym exists and belongs to manager
    const gym = await Gym.findById(gymId);
    if (!gym) {
      return res.status(404).json({ error: 'Gym not found' });
    }

    if (gym.managerId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Not authorized to create sessions for this gym' });
    }

    const session = new Session({
      gymId,
      title,
      description,
      date,
      startTime,
      endTime,
      creditsCost,
      capacity,
      availableSlots: capacity,
      sessionType,
      instructor
    });

    await session.save();
    res.status(201).json({ message: 'Session created successfully', session });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSessions = async (req, res) => {
  try {
    const { gymId } = req.query;
    const filter = gymId ? { gymId, isActive: true } : { isActive: true };

    const sessions = await Session.find(filter)
      .populate('gymId', 'name address location')
      .sort({ date: 1, startTime: 1 });

    res.json({ sessions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSessionById = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id).populate('gymId');
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    res.json({ session });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id).populate('gymId');

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (session.gymId.managerId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Not authorized to update this session' });
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (key !== 'availableSlots') { // Don't allow direct modification of availableSlots
        session[key] = updates[key];
      }
    });

    await session.save();
    res.json({ message: 'Session updated successfully', session });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id).populate('gymId');

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (session.gymId.managerId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this session' });
    }

    await session.deleteOne();
    res.json({ message: 'Session deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
