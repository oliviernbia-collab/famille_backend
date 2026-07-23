const { ShoppingItem, User, FamilyMember } = require('../models');
const { logActivity, ACTIONS } = require('../utils/activityLog');

const PARENT_ROLES = ['father', 'mother'];

const includeOptions = [
  { model: User, as: 'author', attributes: ['id', 'name', 'avatarUrl'] },
  { model: User, as: 'assignee', attributes: ['id', 'name', 'avatarUrl'] },
];

function isParentRole(req) {
  return req.user.isSuperAdmin || PARENT_ROLES.includes(req.familyMember.role);
}

async function listItems(req, res, next) {
  try {
    const { type } = req.query;
    const where = { familyId: req.familyId };

    if (type === 'personal') {
      where.type = 'personal';
      where.addedBy = req.user.id;
    } else if (type === 'child') {
      where.type = 'child';
      if (!isParentRole(req)) {
        where.assignedTo = req.user.id;
      }
    }

    const items = await ShoppingItem.findAll({
      where,
      include: includeOptions,
      order: [
        ['isChecked', 'ASC'],
        ['createdAt', 'DESC'],
      ],
    });

    return res.json({ items });
  } catch (error) {
    next(error);
  }
}

async function createItem(req, res, next) {
  try {
    const { name, quantity, assignedTo, type, dueDate } = req.body;
    const itemType = type === 'child' ? 'child' : 'personal';

    if (itemType === 'child') {
      if (!isParentRole(req)) {
        return res.status(403).json({ message: 'Seuls les parents peuvent ajouter un article pour un enfant.' });
      }
      if (!assignedTo) {
        return res.status(400).json({ message: 'Choisissez à quel enfant cet article est destiné.' });
      }
      const childMember = await FamilyMember.findOne({
        where: { familyId: req.familyId, userId: assignedTo, role: 'child' },
      });
      if (!childMember) {
        return res.status(400).json({ message: "Cet utilisateur n'est pas un enfant de cette famille." });
      }
    }

    const item = await ShoppingItem.create({
      familyId: req.familyId,
      name,
      quantity: quantity || null,
      addedBy: req.user.id,
      type: itemType,
      assignedTo: itemType === 'child' ? assignedTo : null,
      dueDate: dueDate || null,
    });

    const created = await ShoppingItem.findByPk(item.id, { include: includeOptions });

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.SHOPPING_CREATED,
      entityType: 'ShoppingItem',
      entityId: item.id,
      description: `${req.user.name} a ajouté l'article "${item.name}" (${itemType === 'child' ? 'enfant' : 'personnel'}).`,
    });

    return res.status(201).json({ item: created });
  } catch (error) {
    next(error);
  }
}

async function toggleItem(req, res, next) {
  try {
    const item = await ShoppingItem.findOne({ where: { id: req.params.id, familyId: req.familyId } });
    if (!item) {
      return res.status(404).json({ message: 'Article introuvable.' });
    }

    const canToggle =
      req.user.isSuperAdmin ||
      (item.type === 'personal' && item.addedBy === req.user.id) ||
      (item.type === 'child' && (isParentRole(req) || item.assignedTo === req.user.id));

    if (!canToggle) {
      return res.status(403).json({ message: 'Vous ne pouvez pas modifier cet article.' });
    }

    item.isChecked = !item.isChecked;
    await item.save();

    const updated = await ShoppingItem.findByPk(item.id, { include: includeOptions });

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: item.isChecked ? ACTIONS.SHOPPING_CHECKED : ACTIONS.SHOPPING_UNCHECKED,
      entityType: 'ShoppingItem',
      entityId: item.id,
      description: `${req.user.name} a marqué l'article "${item.name}" comme ${item.isChecked ? 'acheté' : 'à acheter'}.`,
    });

    return res.json({ item: updated });
  } catch (error) {
    next(error);
  }
}

async function deleteItem(req, res, next) {
  try {
    const item = await ShoppingItem.findOne({ where: { id: req.params.id, familyId: req.familyId } });
    if (!item) {
      return res.status(404).json({ message: 'Article introuvable.' });
    }

    if (item.type === 'personal' && item.addedBy !== req.user.id && !req.user.isSuperAdmin) {
      return res.status(403).json({ message: 'Vous ne pouvez supprimer que vos propres articles.' });
    }
    if (item.type === 'child' && !isParentRole(req)) {
      return res.status(403).json({ message: 'Seuls les parents peuvent supprimer un article enfant.' });
    }

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.SHOPPING_DELETED,
      entityType: 'ShoppingItem',
      entityId: item.id,
      description: `${req.user.name} a supprimé l'article "${item.name}".`,
    });

    await item.destroy();
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = { listItems, createItem, toggleItem, deleteItem };
