const { Family } = require('../models');

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomCode(length = 6) {
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return code;
}

async function generateUniqueInviteCode() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = randomCode();
    // eslint-disable-next-line no-await-in-loop
    const existing = await Family.findOne({ where: { inviteCode: code } });
    if (!existing) return code;
  }
  throw new Error("Impossible de générer un code d'invitation unique.");
}

module.exports = { generateUniqueInviteCode };
