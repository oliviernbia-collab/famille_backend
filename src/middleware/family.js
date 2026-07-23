const { FamilyMember, Family } = require('../models');

function resolveFamilyId(req) {
  return req.params.familyId || req.body.familyId || req.query.familyId || req.tokenFamilyId;
}

async function loadFamilyMember(req, res, next) {
  try {
    const familyId = resolveFamilyId(req);

    if (!familyId) {
      return res.status(400).json({ message: 'Aucune famille associée à cette requête.' });
    }

    const membership = await FamilyMember.findOne({
      where: { familyId, userId: req.user.id },
    });

    if (!membership) {
      if (req.user.isSuperAdmin) {
        const family = await Family.findByPk(familyId);
        if (!family) {
          return res.status(404).json({ message: 'Famille introuvable.' });
        }
        req.familyId = Number(familyId);
        req.familyMember = { familyId: Number(familyId), userId: req.user.id, role: 'father' };
        req.isSuperAdminAccess = true;
        return next();
      }
      return res.status(403).json({ message: "Vous n'appartenez pas à cette famille." });
    }

    req.familyId = Number(familyId);
    req.familyMember = membership;
    next();
  } catch (error) {
    next(error);
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.familyMember || !roles.includes(req.familyMember.role)) {
      return res.status(403).json({ message: 'Action non autorisée pour ce profil.' });
    }
    next();
  };
}

module.exports = { loadFamilyMember, authorizeRoles };
