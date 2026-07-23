const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');
const { requireSuperAdmin } = require('../middleware/admin');

const router = express.Router();

router.use(authenticate, requireSuperAdmin);

router.get('/families', adminController.listFamilies);
router.get('/families/:id', adminController.getFamily);
router.get('/activity', adminController.listActivity);

module.exports = router;
