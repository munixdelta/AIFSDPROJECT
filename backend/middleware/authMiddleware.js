/**
 * Authentication Middleware
 * Intercepts protected requests to verify JSON Web Tokens.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // Check if token exists in Authorization Header and starts with 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token from header: "Bearer <token_string>"
      token = req.headers.authorization.split(' ')[1];

      // Decode and verify the token using JWT_SECRET
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find the user associated with the token ID and attach to request object
      // Exclude password from the user object for safety!
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        res.status(401);
        throw new Error('Not authorized, user not found');
      }

      // Move to the next middleware or controller
      next();
    } catch (error) {
      console.error(`JWT validation error: ${error.message}`);
      res.status(401);
      next(new Error('Not authorized, token failed or expired'));
    }
  }

  // If no token is provided
  if (!token) {
    res.status(401);
    next(new Error('Not authorized, no token provided'));
  }
};

module.exports = { protect };
