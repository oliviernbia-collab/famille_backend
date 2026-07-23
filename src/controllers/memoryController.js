const { Memory, User } = require('../models');
const { logActivity, ACTIONS } = require('../utils/activityLog');

const includeOptions = [{ model: User, as: 'author', attributes: ['id', 'name', 'avatarUrl'] }];

async function listMemories(req, res, next) {
  try {
    const memories = await Memory.findAll({
      where: { familyId: req.familyId },
      include: includeOptions,
      order: [['takenAt', 'DESC']],
    });

    return res.json({ memories });
  } catch (error) {
    next(error);
  }
}

async function createMemory(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucun fichier reçu.' });
    }

    const { title, caption, takenAt } = req.body;
    const mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'photo';
    const mediaUrl = `/uploads/memories/${req.file.filename}`;

    const memory = await Memory.create({
      familyId: req.familyId,
      title: title || null,
      caption: caption || null,
      mediaUrl,
      mediaType,
      takenAt: takenAt || new Date(),
      uploadedBy: req.user.id,
    });

    const created = await Memory.findByPk(memory.id, { include: includeOptions });

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.MEMORY_CREATED,
      entityType: 'Memory',
      entityId: memory.id,
      description: `${req.user.name} a ajouté un souvenir${title ? ` "${title}"` : ''} (${mediaType}).`,
    });

    return res.status(201).json({ memory: created });
  } catch (error) {
    next(error);
  }
}

async function deleteMemory(req, res, next) {
  try {
    const memory = await Memory.findOne({ where: { id: req.params.id, familyId: req.familyId } });
    if (!memory) {
      return res.status(404).json({ message: 'Souvenir introuvable.' });
    }

    await memory.destroy();

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.MEMORY_DELETED,
      entityType: 'Memory',
      entityId: memory.id,
      description: `${req.user.name} a supprimé un souvenir${memory.title ? ` "${memory.title}"` : ''}.`,
    });

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = { listMemories, createMemory, deleteMemory };
