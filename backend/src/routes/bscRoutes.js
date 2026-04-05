const express = require('express');
const router = express.Router();
const BscController = require('../controllers/bscController');

router.get('/perspectives', BscController.getPerspectives);
router.post('/indicators', BscController.createIndicator);
router.post('/indicators/value', BscController.recordIndicatorValue);

module.exports = router;
