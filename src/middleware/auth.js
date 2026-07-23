const jwt = require('jsonwebtoken');
const { User } = require('../models');

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: 'Authentification requise.' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(payload.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Compte introuvable ou désactivé.' });
    }

    req.user = user;
    req.tokenFamilyId = payload.familyId || null;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Session invalide ou expirée.' });
  }
}

module.exports = { authenticate };
