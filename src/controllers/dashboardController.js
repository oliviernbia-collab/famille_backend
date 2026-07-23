const { Op } = require('sequelize');
const { Event, Task, ShoppingItem, Memory, User } = require('../models');

const QUOTES = [
  'Une famille unie est une force tranquille.',
  "Ensemble, chaque petit pas compte.",
  "Le bonheur est plus vrai quand il est partagé en famille.",
  "La communication est le cœur de toute famille heureuse.",
  "Chaque jour est une nouvelle occasion de se rapprocher.",
  "Les petits gestes du quotidien construisent les grands souvenirs.",
  "L'amour en famille se cultive chaque jour.",
];

function quoteOfTheDay() {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  return QUOTES[dayIndex % QUOTES.length];
}

async function getDashboard(req, res, next) {
  try {
    const familyId = req.familyId;
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const [
      todayEvents,
      nextEvent,
      pendingTasks,
      pendingTasksCount,
      doneTasksCount,
      shoppingItems,
      shoppingPendingCount,
      recentMemories,
    ] = await Promise.all([
        Event.findAll({
          where: { familyId, startAt: { [Op.between]: [startOfDay, endOfDay] } },
          include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'avatarUrl'] }],
          order: [['startAt', 'ASC']],
        }),
        Event.findOne({
          where: { familyId, startAt: { [Op.gte]: now } },
          order: [['startAt', 'ASC']],
        }),
        Task.findAll({
          where: { familyId, status: 'pending' },
          include: [{ model: User, as: 'assignee', attributes: ['id', 'name', 'avatarUrl'] }],
          order: [['dueDate', 'ASC']],
          limit: 5,
        }),
        Task.count({ where: { familyId, status: 'pending' } }),
        Task.count({ where: { familyId, status: 'done' } }),
        ShoppingItem.findAll({ where: { familyId, isChecked: false }, limit: 5 }),
        ShoppingItem.count({ where: { familyId, isChecked: false } }),
        Memory.findAll({
          where: { familyId },
          include: [{ model: User, as: 'author', attributes: ['id', 'name', 'avatarUrl'] }],
          order: [['takenAt', 'DESC']],
          limit: 3,
        }),
      ]);

    const totalTasks = pendingTasksCount + doneTasksCount;
    const completionRate = totalTasks ? Math.round((doneTasksCount / totalTasks) * 100) : 0;

    return res.json({
      quote: quoteOfTheDay(),
      todayEvents,
      nextEvent,
      tasks: { pending: pendingTasks, completionRate },
      shopping: { pendingCount: shoppingPendingCount, items: shoppingItems },
      recentMemories,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getDashboard };
