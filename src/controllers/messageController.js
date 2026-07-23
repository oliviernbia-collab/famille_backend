const fs = require('fs');
const path = require('path');
const { Conversation, Message, User } = require('../models');
const { logActivity, ACTIONS } = require('../utils/activityLog');

const senderAttributes = ['id', 'name', 'avatarUrl'];

const replyToInclude = {
  model: Message,
  as: 'replyTo',
  include: [{ model: User, as: 'sender', attributes: senderAttributes }],
};

async function getFamilyConversation(familyId) {
  let conversation = await Conversation.findOne({ where: { familyId, type: 'family' } });
  if (!conversation) {
    conversation = await Conversation.create({ familyId, type: 'family' });
  }
  return conversation;
}

async function resolveReplyToId(conversationId, rawReplyToId) {
  if (!rawReplyToId) return null;
  const replyToId = Number(rawReplyToId);
  if (!Number.isInteger(replyToId)) return null;

  const original = await Message.findOne({ where: { id: replyToId, conversationId } });
  return original ? replyToId : null;
}

async function listMessages(req, res, next) {
  try {
    const conversation = await getFamilyConversation(req.familyId);

    const messages = await Message.findAll({
      where: { conversationId: conversation.id },
      include: [{ model: User, as: 'sender', attributes: senderAttributes }, replyToInclude],
      order: [['createdAt', 'ASC']],
      limit: 200,
    });

    return res.json({ conversationId: conversation.id, messages });
  } catch (error) {
    next(error);
  }
}

async function createMessage(req, res, next) {
  try {
    const { content, replyToId } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Le message ne peut pas être vide.' });
    }

    const conversation = await getFamilyConversation(req.familyId);

    const message = await Message.create({
      conversationId: conversation.id,
      senderId: req.user.id,
      content: content.trim(),
      replyToId: await resolveReplyToId(conversation.id, replyToId),
    });

    const created = await Message.findByPk(message.id, {
      include: [{ model: User, as: 'sender', attributes: senderAttributes }, replyToInclude],
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`family:${req.familyId}`).emit('message:new', created);
    }

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.MESSAGE_CREATED,
      entityType: 'Message',
      entityId: message.id,
      description: `${req.user.name} a envoyé un message dans le chat familial.`,
    });

    return res.status(201).json({ message: created });
  } catch (error) {
    next(error);
  }
}

async function createVoiceMessage(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucun fichier audio reçu.' });
    }

    const conversation = await getFamilyConversation(req.familyId);

    const message = await Message.create({
      conversationId: conversation.id,
      senderId: req.user.id,
      attachmentUrl: `/uploads/voice/${req.file.filename}`,
      replyToId: await resolveReplyToId(conversation.id, req.body.replyToId),
    });

    const created = await Message.findByPk(message.id, {
      include: [{ model: User, as: 'sender', attributes: senderAttributes }, replyToInclude],
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`family:${req.familyId}`).emit('message:new', created);
    }

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.MESSAGE_VOICE_CREATED,
      entityType: 'Message',
      entityId: message.id,
      description: `${req.user.name} a envoyé un message vocal dans le chat familial.`,
    });

    return res.status(201).json({ message: created });
  } catch (error) {
    next(error);
  }
}

async function deleteMessage(req, res, next) {
  try {
    const conversation = await getFamilyConversation(req.familyId);
    const message = await Message.findOne({
      where: { id: req.params.id, conversationId: conversation.id },
    });

    if (!message) {
      return res.status(404).json({ message: 'Message introuvable.' });
    }
    if (message.senderId !== req.user.id && !req.user.isSuperAdmin) {
      return res.status(403).json({ message: 'Vous ne pouvez supprimer que vos propres messages.' });
    }

    if (message.attachmentUrl) {
      const filePath = path.join(process.env.UPLOAD_DIR || 'uploads', message.attachmentUrl.replace('/uploads/', ''));
      fs.unlink(filePath, () => {});
    }

    const deletedId = message.id;
    await message.destroy();

    const io = req.app.get('io');
    if (io) {
      io.to(`family:${req.familyId}`).emit('message:deleted', { id: deletedId });
    }

    await logActivity({
      familyId: req.familyId,
      userId: req.user.id,
      action: ACTIONS.MESSAGE_DELETED,
      entityType: 'Message',
      entityId: deletedId,
      description: `${req.user.name} a supprimé un message du chat familial.`,
    });

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = { listMessages, createMessage, createVoiceMessage, deleteMessage, getFamilyConversation };
