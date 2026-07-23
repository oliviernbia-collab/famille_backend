const { Op } = require('sequelize');
const { Family, FamilyMember, User, ActivityLog } = require('../models');

async function listFamilies(req, res, next) {
  try {
    const { name, from, to } = req.query;
    const where = {};

    if (name) {
      where.name = { [Op.like]: `%${name}%` };
    }
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt[Op.gte] = new Date(from);
      if (to) where.createdAt[Op.lte] = new Date(to);
    }

    const families = await Family.findAll({
      where,
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'DESC']],
    });

    const withCounts = await Promise.all(
      families.map(async (family) => {
        const memberCount = await FamilyMember.count({ where: { familyId: family.id } });
        return { ...family.toJSON(), memberCount };
      })
    );

    return res.json({ families: withCounts });
  } catch (error) {
    next(error);
  }
}

async function getFamily(req, res, next) {
  try {
    const family = await Family.findByPk(req.params.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        {
          model: FamilyMember,
          as: 'members',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'avatarUrl', 'createdAt'] }],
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

async function listActivity(req, res, next) {
  try {
    const { familyId, userId, action, from, to, page, limit } = req.query;
    const where = {};

    if (familyId) where.familyId = familyId;
    if (userId) where.userId = userId;
    if (action) where.action = action;
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt[Op.gte] = new Date(from);
      if (to) where.createdAt[Op.lte] = new Date(to);
    }

    const pageSize = Math.min(Number(limit) || 50, 200);
    const currentPage = Math.max(Number(page) || 1, 1);

    const { rows, count } = await ActivityLog.findAndCountAll({
      where,
      include: [
        { model: User, as: 'actor', attributes: ['id', 'name', 'avatarUrl'] },
        { model: Family, as: 'family', attributes: ['id', 'name'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: pageSize,
      offset: (currentPage - 1) * pageSize,
    });

    return res.json({ logs: rows, total: count, page: currentPage, pageSize });
  } catch (error) {
    next(error);
  }
}

module.exports = { listFamilies, getFamily, listActivity };
