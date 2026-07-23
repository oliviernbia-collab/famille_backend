const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { User, FamilyMember } = require('../models');
const { corsOptions } = require('./cors');

function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: corsOptions,
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentification requise.'));

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(payload.userId);
      if (!user || !user.isActive) return next(new Error('Utilisateur invalide.'));

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Session invalide ou expirée.'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('family:join', async (familyId) => {
      const membership = await FamilyMember.findOne({
        where: { familyId, userId: socket.user.id },
      });
      if (membership) {
        socket.join(`family:${familyId}`);
      }
    });

    socket.on('family:leave', (familyId) => {
      socket.leave(`family:${familyId}`);
    });
  });

  return io;
}

module.exports = { initSocket };
