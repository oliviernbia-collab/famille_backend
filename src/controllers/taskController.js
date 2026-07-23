const { Task, User, FamilyMember } = require('../models');
const { logActivity, ACTIONS } = require('../utils/activityLog');

const PARENT_ROLES = ['father', 'mother'];

const includeOptions = [
  { model: User, as: 'assignee', attributes: ['id', 'name', 'avatarUrl'] },
  { model: User, as: 'creator', attributes: ['id', 'name', 'avatarUrl'] },
];

function isParentRole(req) {
  return req.user.isSuperAdmin || PARENT_ROLES.includes(req.familyMember.role);
}

async function listTasks(req, res, next) {
  try {
    const { type } = req.query;
    const where = { familyId: req.familyId };

    if (type === 'personal') {
      where.type = 'personal';
      where.createdBy = req.user.id;
    } else if (type === 'child') {
      where.type = 'child';
      if (!isParentRole(req)) {
        where.assignedTo = req.user.id;
      }
    }

    const tasks = await Task.findAll({
      where,
      include: includeOptions,
      order: [
        ['status', 'ASC'],
        ['dueDate', 'ASC'],
      ],
    });

    return res.json({ tasks });
  } catch (error) {
    next(error);
  }
}

async function createTask(req, res, next) {
  try {
    const { title, assignedTo, dueDate, priority, type } = req.body;
    const taskType = type === 'child' ? 'child' : 'personal';

    if (taskType === 'child') {
      if (!isParentRole(req)) {
        return res.status(403).json({ message: 'Seuls les parents peuvent créer une tâche pour un enfant.' });
      }
      if (!assignedTo) {
        return res.status(400).json({ message: 'Choisissez à quel enfant assigner cette tâche.' });
      }
      const childMember = await FamilyMember.findOne({
        where: { familyId: req.familyId, userId: assignedTo, role: 'child' },
      });
      if (!childMember) {
        return res.status(400).json({ message: "Cet utilisateur n'est pas un enfant de cette famille." });
      }
    }

    const task = await Task.create({
      familyId: req.familyId,
      title,
      assignedTo: taskType === 'child' ? assignedTo : null,
      dueDate: dueDate || null,
      priority: priority || 'medium',
      createdBy: req.user.id,
      type: taskType,
    });

    const created = await Task.findByPk(task.id, { include: includeOptions });

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.TASK_CREATED,
      entityType: 'Task',
      entityId: task.id,
      description: `${req.user.name} a créé la tâche "${task.title}" (${taskType === 'child' ? 'enfant' : 'personnelle'}).`,
    });

    return res.status(201).json({ task: created });
  } catch (error) {
    next(error);
  }
}

async function updateTask(req, res, next) {
  try {
    const task = await Task.findOne({ where: { id: req.params.id, familyId: req.familyId } });
    if (!task) {
      return res.status(404).json({ message: 'Tâche introuvable.' });
    }

    if (task.type === 'personal' && task.createdBy !== req.user.id && !req.user.isSuperAdmin) {
      return res.status(403).json({ message: 'Vous ne pouvez modifier que vos propres tâches.' });
    }
    if (task.type === 'child' && !isParentRole(req)) {
      return res.status(403).json({ message: 'Seuls les parents peuvent modifier une tâche enfant.' });
    }

    const { title, assignedTo, dueDate, priority, status } = req.body;
    await task.update({ title, assignedTo, dueDate, priority, status });

    const updated = await Task.findByPk(task.id, { include: includeOptions });

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.TASK_UPDATED,
      entityType: 'Task',
      entityId: task.id,
      description: `${req.user.name} a modifié la tâche "${task.title}".`,
    });

    return res.json({ task: updated });
  } catch (error) {
    next(error);
  }
}

async function completeTask(req, res, next) {
  try {
    const task = await Task.findOne({ where: { id: req.params.id, familyId: req.familyId } });
    if (!task) {
      return res.status(404).json({ message: 'Tâche introuvable.' });
    }

    const canToggle =
      req.user.isSuperAdmin ||
      (task.type === 'personal' && task.createdBy === req.user.id) ||
      (task.type === 'child' && (isParentRole(req) || task.assignedTo === req.user.id));

    if (!canToggle) {
      return res.status(403).json({ message: 'Vous ne pouvez pas modifier cette tâche.' });
    }

    task.status = task.status === 'done' ? 'pending' : 'done';
    await task.save();

    const updated = await Task.findByPk(task.id, { include: includeOptions });

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: task.status === 'done' ? ACTIONS.TASK_COMPLETED : ACTIONS.TASK_REOPENED,
      entityType: 'Task',
      entityId: task.id,
      description: `${req.user.name} a marqué la tâche "${task.title}" comme ${task.status === 'done' ? 'terminée' : 'à faire'}.`,
    });

    return res.json({ task: updated });
  } catch (error) {
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOne({ where: { id: req.params.id, familyId: req.familyId } });
    if (!task) {
      return res.status(404).json({ message: 'Tâche introuvable.' });
    }

    if (task.type === 'personal' && task.createdBy !== req.user.id && !req.user.isSuperAdmin) {
      return res.status(403).json({ message: 'Vous ne pouvez supprimer que vos propres tâches.' });
    }
    if (task.type === 'child' && !isParentRole(req)) {
      return res.status(403).json({ message: 'Seuls les parents peuvent supprimer une tâche enfant.' });
    }

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.TASK_DELETED,
      entityType: 'Task',
      entityId: task.id,
      description: `${req.user.name} a supprimé la tâche "${task.title}".`,
    });

    await task.destroy();
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function getScores(req, res, next) {
  try {
    const [tasks, members] = await Promise.all([
      Task.findAll({ where: { familyId: req.familyId } }),
      FamilyMember.findAll({
        where: { familyId: req.familyId },
        include: [{ model: User, as: 'user', attributes: ['id', 'name', 'avatarUrl'] }],
      }),
    ]);

    const scores = members.map((member) => {
      const memberTasks = tasks.filter((t) => t.assignedTo === member.userId);
      const done = memberTasks.filter((t) => t.status === 'done').length;
      return {
        user: member.user,
        totalTasks: memberTasks.length,
        completedTasks: done,
        completionRate: memberTasks.length ? Math.round((done / memberTasks.length) * 100) : 0,
      };
    });

    scores.sort((a, b) => b.completedTasks - a.completedTasks);

    return res.json({ scores });
  } catch (error) {
    next(error);
  }
}

module.exports = { listTasks, createTask, updateTask, completeTask, deleteTask, getScores };
