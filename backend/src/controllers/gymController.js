const Gym = require('../models/Gym');
const Session = require('../models/Session');

exports.createGym = async (req, res) => {
  try {
    const { name, description, address, location, images, amenities } = req.body;

    const gym = new Gym({
      name,
      description,
      address,
      location,
      images,
      amenities,
      managerId: req.userId
    });

    await gym.save();
    res.status(201).json({ message: 'Gym created successfully', gym });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getGyms = async (req, res) => {
  try {
    const gyms = await Gym.find().populate('managerId', 'name email');
    res.json({ gyms });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getGymById = async (req, res) => {
  try {
    const gym = await Gym.findById(req.params.id).populate('managerId', 'name email');
    if (!gym) {
      return res.status(404).json({ error: 'Gym not found' });
    }
    res.json({ gym });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getNearbyGyms = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 10000 } = req.query;

    if (!longitude || !latitude) {
      return res.status(400).json({ error: 'Longitude and latitude are required' });
    }

    const gyms = await Gym.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    }).populate('managerId', 'name email');

    res.json({ gyms });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateGym = async (req, res) => {
  try {
    const gym = await Gym.findById(req.params.id);

    if (!gym) {
      return res.status(404).json({ error: 'Gym not found' });
    }

    if (gym.managerId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Not authorized to update this gym' });
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => {
      gym[key] = updates[key];
    });

    await gym.save();
    res.json({ message: 'Gym updated successfully', gym });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteGym = async (req, res) => {
  try {
    const gym = await Gym.findById(req.params.id);

    if (!gym) {
      return res.status(404).json({ error: 'Gym not found' });
    }

    if (gym.managerId.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this gym' });
    }

    await gym.deleteOne();
    res.json({ message: 'Gym deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getManagerGyms = async (req, res) => {
  try {
    const gyms = await Gym.find({ managerId: req.userId });
    res.json({ gyms });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
