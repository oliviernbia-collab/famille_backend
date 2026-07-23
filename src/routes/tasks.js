const express = require('express');
const { body } = require('express-validator');
const taskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');
const { loadFamilyMember } = require('../middleware/family');
const { validate } = require('../middleware/validate');

const router = express.Router({ mergeParams: true });

router.use(authenticate, loadFamilyMember);

router.get('/', taskController.listTasks);
router.get('/scores', taskController.getScores);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Le titre est requis.'),
    body('type').optional().isIn(['personal', 'child']).withMessage('Type de tâche invalide.'),
  ],
  validate,
  taskController.createTask
);

router.put('/:id', taskController.updateTask);
router.patch('/:id/complete', taskController.completeTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;
