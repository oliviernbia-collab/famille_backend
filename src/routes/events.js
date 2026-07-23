const express = require('express');
const { body } = require('express-validator');
const eventController = require('../controllers/eventController');
const { authenticate } = require('../middleware/auth');
const { loadFamilyMember } = require('../middleware/family');
const { validate } = require('../middleware/validate');

const router = express.Router({ mergeParams: true });

router.use(authenticate, loadFamilyMember);

router.get('/', eventController.listEvents);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Le titre est requis.'),
    body('startAt').isISO8601().withMessage('Date de début invalide.'),
  ],
  validate,
  eventController.createEvent
);

router.get('/:id', eventController.getEvent);
router.put('/:id', eventController.updateEvent);
router.delete('/:id', eventController.deleteEvent);

module.exports = router;
