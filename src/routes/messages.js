const express = require('express');
const messageController = require('../controllers/messageController');
const { authenticate } = require('../middleware/auth');
const { loadFamilyMember } = require('../middleware/family');
const { uploadVoice } = require('../middleware/upload');

const router = express.Router({ mergeParams: true });

router.use(authenticate, loadFamilyMember);

router.get('/', messageController.listMessages);
router.post('/', messageController.createMessage);
router.post('/voice', uploadVoice.single('file'), messageController.createVoiceMessage);
router.delete('/:id', messageController.deleteMessage);

module.exports = router;
