const express = require('express');
const memoryController = require('../controllers/memoryController');
const { authenticate } = require('../middleware/auth');
const { loadFamilyMember } = require('../middleware/family');
const { uploadMemory } = require('../middleware/upload');

const router = express.Router({ mergeParams: true });

router.use(authenticate, loadFamilyMember);

router.get('/', memoryController.listMemories);
router.post('/', uploadMemory.single('file'), memoryController.createMemory);
router.delete('/:id', memoryController.deleteMemory);

module.exports = router;
