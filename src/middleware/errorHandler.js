function notFound(req, res) {
  res.status(404).json({ message: 'Ressource introuvable.' });
}

function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ message: 'Cette ressource existe déjà.' });
  }

  if (err.name === 'SequelizeValidationError') {
    return res.status(422).json({ message: 'Données invalides.', errors: err.errors });
  }

  if (err instanceof require('multer').MulterError || /accept/i.test(err.message || '')) {
    return res.status(400).json({ message: err.message });
  }

  res.status(err.status || 500).json({ message: err.message || 'Erreur serveur.' });
}

module.exports = { notFound, errorHandler };
