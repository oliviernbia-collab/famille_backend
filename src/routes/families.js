const express = require('express');
const familyController = require('../controllers/familyController');
const { authenticate } = require('../middleware/auth');
const { loadFamilyMember, authorizeRoles } = require('../middleware/family');
const { uploadFamilyPhoto } = require('../middleware/upload');

const router = express.Router();

router.use(authenticate);
router.get('/:familyId', loadFamilyMember, familyController.getFamily);
router.patch(
  '/:familyId/photo',
  loadFamilyMember,
  authorizeRoles('father', 'mother'),
  uploadFamilyPhoto.single('file'),
  familyController.updatePhoto
);
router.post(
  '/:familyId/regenerate-code',
  loadFamilyMember,
  authorizeRoles('father', 'mother'),
  familyController.regenerateInviteCode
);

module.exports = router;
