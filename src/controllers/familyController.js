const { Family, FamilyMember, User } = require('../models');
const { generateUniqueInviteCode } = require('../utils/inviteCode');

async function getFamily(req, res, next) {
  try {
    const family = await Family.findByPk(req.familyId, {
      include: [
        {
          model: FamilyMember,
          as: 'members',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'avatarUrl', 'email'] }],
        },
      ],
    });

    if (!family) {
      return res.status(404).json({ message: 'Famille introuvable.' });
    }

    return res.json({ family });
  } catch (error) {
    next(error);
  }
}

async function updatePhoto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucun fichier reçu.' });
    }

    const family = await Family.findByPk(req.familyId);
    if (!family) {
      return res.status(404).json({ message: 'Famille introuvable.' });
    }

    family.photoUrl = `/uploads/family/${req.file.filename}`;
    await family.save();

    return res.json({ family });
  } catch (error) {
    next(error);
  }
}

async function regenerateInviteCode(req, res, next) {
  try {
    const family = await Family.findByPk(req.familyId);
    if (!family) {
      return res.status(404).json({ message: 'Famille introuvable.' });
    }

    family.inviteCode = await generateUniqueInviteCode();
    await family.save();

    return res.json({ family });
  } catch (error) {
    next(error);
  }
}

module.exports = { getFamily, updatePhoto, regenerateInviteCode };
