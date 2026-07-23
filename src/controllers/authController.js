const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Family, FamilyMember, Conversation } = require('../models');
const { generateUniqueInviteCode } = require('../utils/inviteCode');
const { logActivity, ACTIONS } = require('../utils/activityLog');

const SALT_ROUNDS = 12;

function sanitizeUser(user) {
  const { id, name, email, phone, avatarUrl, isActive, isSuperAdmin, createdAt } = user;
  return { id, name, email, phone, avatarUrl, isActive, isSuperAdmin, createdAt };
}

function signToken(userId, familyId) {
  return jwt.sign({ userId, familyId: familyId || null }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
}

async function register(req, res, next) {
  try {
    const { name, email, phone, password, mode, familyName, inviteCode, role, birthDate } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'Un compte existe déjà avec cet email.' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ name, email, phone, passwordHash });

    let family;
    let memberRole;

    if (mode === 'join') {
      family = await Family.findOne({ where: { inviteCode: String(inviteCode).toUpperCase().trim() } });
      if (!family) {
        return res.status(404).json({ message: "Code d'invitation introuvable." });
      }
      memberRole = role || 'child';
    } else {
      family = await Family.create({
        name: familyName,
        inviteCode: await generateUniqueInviteCode(),
        createdBy: user.id,
      });
      memberRole = role || 'father';
      await Conversation.create({ familyId: family.id, type: 'family' });
    }

    const membership = await FamilyMember.create({
      familyId: family.id,
      userId: user.id,
      role: memberRole,
      birthDate: birthDate || null,
      joinedAt: new Date(),
    });

    const token = signToken(user.id, family.id);

    await logActivity({
      familyId: family.id,
      userId: user.id,
      action: ACTIONS.AUTH_REGISTER,
      entityType: 'User',
      entityId: user.id,
      description: `${user.name} a rejoint la famille "${family.name}" en tant que ${membership.role}.`,
    });

    return res.status(201).json({
      token,
      user: sanitizeUser(user),
      family,
      role: membership.role,
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Ce compte a été désactivé.' });
    }

    const membership = await FamilyMember.findOne({
      where: { userId: user.id },
      include: [{ model: Family, as: 'family' }],
      order: [['joinedAt', 'ASC']],
    });

    const token = signToken(user.id, membership ? membership.familyId : null);

    await logActivity({
      familyId: membership ? membership.familyId : null,
      userId: user.id,
      action: ACTIONS.AUTH_LOGIN,
      entityType: 'User',
      entityId: user.id,
      description: `${user.name} s'est connecté.`,
    });

    return res.json({
      token,
      user: sanitizeUser(user),
      family: membership ? membership.family : null,
      role: membership ? membership.role : null,
    });
  } catch (error) {
    next(error);
  }
}

async function me(req, res, next) {
  try {
    const memberships = await FamilyMember.findAll({
      where: { userId: req.user.id },
      include: [{ model: Family, as: 'family' }],
    });

    return res.json({ user: sanitizeUser(req.user), memberships });
  } catch (error) {
    next(error);
  }
}

async function updateAvatar(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucun fichier reçu.' });
    }

    req.user.avatarUrl = `/uploads/avatars/${req.file.filename}`;
    await req.user.save();

    return res.json({ user: sanitizeUser(req.user) });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login, me, updateAvatar, sanitizeUser };
