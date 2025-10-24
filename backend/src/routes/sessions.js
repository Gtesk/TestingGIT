const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const { auth, isManager } = require('../middleware/auth');

router.post('/', auth, isManager, sessionController.createSession);
router.get('/', sessionController.getSessions);
router.get('/:id', sessionController.getSessionById);
router.put('/:id', auth, isManager, sessionController.updateSession);
router.delete('/:id', auth, isManager, sessionController.deleteSession);

module.exports = router;
