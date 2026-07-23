const { Op } = require('sequelize');
const { Event, EventParticipant, User } = require('../models');
const { logActivity, ACTIONS } = require('../utils/activityLog');

const includeOptions = [
  { model: User, as: 'creator', attributes: ['id', 'name', 'avatarUrl'] },
  {
    model: EventParticipant,
    as: 'participants',
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'avatarUrl'] }],
  },
];

async function listEvents(req, res, next) {
  try {
    const { from, to } = req.query;
    const where = { familyId: req.familyId };

    if (from && to) {
      where.startAt = { [Op.between]: [new Date(from), new Date(to)] };
    }

    const events = await Event.findAll({
      where,
      include: includeOptions,
      order: [['startAt', 'ASC']],
    });

    return res.json({ events });
  } catch (error) {
    next(error);
  }
}

async function createEvent(req, res, next) {
  try {
    const { title, category, color, startAt, endAt, location, participantIds } = req.body;

    const event = await Event.create({
      familyId: req.familyId,
      title,
      category,
      color,
      startAt,
      endAt,
      location,
      createdBy: req.user.id,
    });

    if (Array.isArray(participantIds) && participantIds.length) {
      await EventParticipant.bulkCreate(
        participantIds.map((userId) => ({ eventId: event.id, userId }))
      );
    }

    const created = await Event.findByPk(event.id, { include: includeOptions });

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.EVENT_CREATED,
      entityType: 'Event',
      entityId: event.id,
      description: `${req.user.name} a créé l'évènement "${event.title}".`,
    });

    return res.status(201).json({ event: created });
  } catch (error) {
    next(error);
  }
}

async function getEvent(req, res, next) {
  try {
    const event = await Event.findOne({
      where: { id: req.params.id, familyId: req.familyId },
      include: includeOptions,
    });

    if (!event) {
      return res.status(404).json({ message: 'Évènement introuvable.' });
    }

    return res.json({ event });
  } catch (error) {
    next(error);
  }
}

async function updateEvent(req, res, next) {
  try {
    const event = await Event.findOne({ where: { id: req.params.id, familyId: req.familyId } });
    if (!event) {
      return res.status(404).json({ message: 'Évènement introuvable.' });
    }

    const { title, category, color, startAt, endAt, location } = req.body;
    await event.update({ title, category, color, startAt, endAt, location });

    const updated = await Event.findByPk(event.id, { include: includeOptions });

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.EVENT_UPDATED,
      entityType: 'Event',
      entityId: event.id,
      description: `${req.user.name} a modifié l'évènement "${event.title}".`,
    });

    return res.json({ event: updated });
  } catch (error) {
    next(error);
  }
}

async function deleteEvent(req, res, next) {
  try {
    const event = await Event.findOne({ where: { id: req.params.id, familyId: req.familyId } });
    if (!event) {
      return res.status(404).json({ message: 'Évènement introuvable.' });
    }

    await event.destroy();

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.EVENT_DELETED,
      entityType: 'Event',
      entityId: event.id,
      description: `${req.user.name} a supprimé l'évènement "${event.title}".`,
    });

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = { listEvents, createEvent, getEvent, updateEvent, deleteEvent };
