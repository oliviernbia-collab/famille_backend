const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { validate } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Trop de tentatives, réessayez plus tard.' },
});

router.post(
  '/register',
  authLimiter,
  [
    body('name').trim().notEmpty().withMessage('Le nom est requis.'),
    body('email').isEmail().withMessage('Email invalide.'),
    body('password').isLength({ min: 6 }).withMessage('Mot de passe trop court (6 caractères min).'),
    body('mode').isIn(['create', 'join']).withMessage('Mode invalide.'),
    body('familyName')
      .if(body('mode').equals('create'))
      .trim()
      .notEmpty()
      .withMessage('Le nom de la famille est requis.'),
    body('inviteCode')
      .if(body('mode').equals('join'))
      .trim()
      .notEmpty()
      .withMessage("Le code d'invitation est requis."),
    body('role').optional().isIn(['father', 'mother', 'child', 'grandparent', 'guest']),
  ],
  validate,
  authController.register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Email invalide.'),
    body('password').notEmpty().withMessage('Mot de passe requis.'),
  ],
  validate,
  authController.login
);

router.get('/me', authenticate, authController.me);
router.patch('/me/avatar', authenticate, uploadAvatar.single('file'), authController.updateAvatar);

module.exports = router;
