const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

async function generatePasswordHash(password) {
  console.log(`[PASSWORD] Generating hash for password with length: ${password.length}`);
  try {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    console.log(`[PASSWORD] Generated hash: ${hash}`);
    return hash;
  } catch (error) {
    console.error(`[PASSWORD] Error generating hash: ${error.message}`);
    throw error;
  }
}

async function validatePassword(password, hash) {
  console.log(`[PASSWORD] Validating password with length: ${password.length}`);
  console.log(`[PASSWORD] Against hash: ${hash}`);
  try {
    const isValid = await bcrypt.compare(password, hash);
    console.log(`[PASSWORD] Validation result: ${isValid}`);
    return isValid;
  } catch (error) {
    console.error(`[PASSWORD] Error validating password: ${error.message}`);
    console.error(`[PASSWORD] Error stack: ${error.stack}`);
    return false;
  }
}

function isPasswordHash(hash) {
  // bcrypt hashes start with $2a$, $2b$, or $2y$ and are 60 characters long
  const bcryptPattern = /^\$2[aby]\$\d{2}\$.{53}$/;
  const result = bcryptPattern.test(hash);
  console.log(`[PASSWORD] Hash validation for "${hash}": ${result}`);
  return result;
}

module.exports = {
  generatePasswordHash,
  validatePassword,
  isPasswordHash,
};