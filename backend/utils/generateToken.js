/**
 * JWT Token Generation Helper
 * Creates a signed JWT token using the secret key, valid for 30 days.
 */

const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d' // Valid for 30 days
  });
};

module.exports = generateToken;
