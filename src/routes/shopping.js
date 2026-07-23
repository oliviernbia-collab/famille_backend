const express = require('express');
const { body } = require('express-validator');
const shoppingController = require('../controllers/shoppingController');
const { authenticate } = require('../middleware/auth');
const { loadFamilyMember } = require('../middleware/family');
const { validate } = require('../middleware/validate');

const router = express.Router({ mergeParams: true });

router.use(authenticate, loadFamilyMember);

router.get('/', shoppingController.listItems);
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage("Le nom de l'article est requis."),
    body('type').optional().isIn(['personal', 'child']).withMessage('Type d\'article invalide.'),
  ],
  validate,
  shoppingController.createItem
);
router.patch('/:id/toggle', shoppingController.toggleItem);
router.delete('/:id', shoppingController.deleteItem);

module.exports = router;
