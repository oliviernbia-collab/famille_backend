const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');
const { loadFamilyMember } = require('../middleware/family');

const router = express.Router({ mergeParams: true });

router.use(authenticate, loadFamilyMember);
router.get('/', dashboardController.getDashboard);

module.exports = router;
