const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
const maxFileSize = Number(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024;

function makeStorage(subfolder) {
  const dest = path.join(uploadDir, subfolder);
  fs.mkdirSync(dest, { recursive: true });

  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, dest),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${uuidv4()}${ext}`);
    },
  });
}

const imageVideoFilter = (req, file, cb) => {
  if (/^image\/|^video\//.test(file.mimetype)) {
    return cb(null, true);
  }
  cb(new Error('Seuls les images et vidéos sont acceptées.'));
};

const imageFilter = (req, file, cb) => {
  if (/^image\//.test(file.mimetype)) {
    return cb(null, true);
  }
  cb(new Error('Seules les images sont acceptées.'));
};

const audioFilter = (req, file, cb) => {
  if (/^audio\//.test(file.mimetype)) {
    return cb(null, true);
  }
  cb(new Error('Seuls les fichiers audio sont acceptés.'));
};

const uploadAvatar = multer({
  storage: makeStorage('avatars'),
  limits: { fileSize: maxFileSize },
  fileFilter: imageFilter,
});

const uploadMemory = multer({
  storage: makeStorage('memories'),
  limits: { fileSize: maxFileSize },
  fileFilter: imageVideoFilter,
});

const uploadVoice = multer({
  storage: makeStorage('voice'),
  limits: { fileSize: maxFileSize },
  fileFilter: audioFilter,
});

const uploadFamilyPhoto = multer({
  storage: makeStorage('family'),
  limits: { fileSize: maxFileSize },
  fileFilter: imageFilter,
});

module.exports = { uploadAvatar, uploadMemory, uploadVoice, uploadFamilyPhoto };
