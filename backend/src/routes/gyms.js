const express = require('express');
const router = express.Router();
const gymController = require('../controllers/gymController');
const { auth, isManager } = require('../middleware/auth');

router.post('/', auth, isManager, gymController.createGym);
router.get('/', gymController.getGyms);
router.get('/nearby', gymController.getNearbyGyms);
router.get('/manager/my-gyms', auth, isManager, gymController.getManagerGyms);
router.get('/:id', gymController.getGymById);
router.put('/:id', auth, isManager, gymController.updateGym);
router.delete('/:id', auth, isManager, gymController.deleteGym);

module.exports = router;
