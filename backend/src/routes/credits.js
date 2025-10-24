const express = require('express');
const router = express.Router();
const creditController = require('../controllers/creditController');
const { auth } = require('../middleware/auth');

router.get('/packages', creditController.getCreditPackages);
router.post('/purchase', auth, creditController.purchaseCredits);
router.get('/balance', auth, creditController.getUserCredits);
router.get('/transactions', auth, creditController.getTransactionHistory);

module.exports = router;
