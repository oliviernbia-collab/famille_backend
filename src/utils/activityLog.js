const { ActivityLog } = require('../models');

const ACTIONS = {
  AUTH_REGISTER: 'auth.register',
  AUTH_LOGIN: 'auth.login',
  TASK_CREATED: 'task.created',
  TASK_UPDATED: 'task.updated',
  TASK_COMPLETED: 'task.completed',
  TASK_REOPENED: 'task.reopened',
  TASK_DELETED: 'task.deleted',
  SHOPPING_CREATED: 'shopping.created',
  SHOPPING_CHECKED: 'shopping.checked',
  SHOPPING_UNCHECKED: 'shopping.unchecked',
  SHOPPING_DELETED: 'shopping.deleted',
  MESSAGE_CREATED: 'message.created',
  MESSAGE_VOICE_CREATED: 'message.voice_created',
  MESSAGE_DELETED: 'message.deleted',
  MEMORY_CREATED: 'memory.created',
  MEMORY_DELETED: 'memory.deleted',
  EVENT_CREATED: 'event.created',
  EVENT_UPDATED: 'event.updated',
  EVENT_DELETED: 'event.deleted',
};

async function logActivity({ familyId, userId, action, entityType, entityId, description, metadata }) {
  try {
    await ActivityLog.create({
      familyId: familyId || null,
      userId,
      action,
      entityType: entityType || null,
      entityId: entityId || null,
      description: description || null,
      metadata: metadata || null,
    });
  } catch (error) {
    console.error('Failed to log activity:', error.message);
  }
}

module.exports = { logActivity, ACTIONS };
