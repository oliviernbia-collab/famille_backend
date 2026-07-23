const express = require('express');

const authRoutes = require('./auth');
const familyRoutes = require('./families');
const dashboardRoutes = require('./dashboard');
const eventRoutes = require('./events');
const taskRoutes = require('./tasks');
const shoppingRoutes = require('./shopping');
const memoryRoutes = require('./memories');
const messageRoutes = require('./messages');
const adminRoutes = require('./admin');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/families', familyRoutes);
router.use('/families/:familyId/dashboard', dashboardRoutes);
router.use('/families/:familyId/events', eventRoutes);
router.use('/families/:familyId/tasks', taskRoutes);
router.use('/families/:familyId/shopping-items', shoppingRoutes);
router.use('/families/:familyId/memories', memoryRoutes);
router.use('/families/:familyId/messages', messageRoutes);

module.exports = router;
