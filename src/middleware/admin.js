function requireSuperAdmin(req, res, next) {
  if (!req.user || !req.user.isSuperAdmin) {
    return res.status(403).json({ message: 'Accès réservé au super administrateur.' });
  }
  next();
}

module.exports = { requireSuperAdmin };
