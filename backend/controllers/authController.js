/**
 * Authentication Controller
 * Handles business logic for user signup and login.
 */

const User = require('../models/User');
const generateToken = require('../utils/generateToken');

/**
 * @desc    Register a new user (admin/manager)
 * @route   POST /api/auth/signup
 * @access  Public
 */
const registerUser = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // 1. Validate required fields
    if (!username || !email || !password) {
      res.status(400);
      throw new Error('Please enter all required fields: username, email, password');
    }

    // 2. Validate password length
    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long');
    }

    // 3. Check if user already exists in DB
    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('A user with this email address already exists');
    }

    // 4. Create new user in database
    // The password will be auto-hashed by our Mongoose pre-save middleware in User.js!
    const user = await User.create({
      username,
      email,
      password
    });

    if (user) {
      // 5. Respond with success & JWT Token
      res.status(201).json({
        success: true,
        message: 'Registration successful!',
        data: {
          _id: user._id,
          username: user.username,
          email: user.email,
          token: generateToken(user._id)
        }
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data received');
    }
  } catch (error) {
    // Pass any errors to our global error handler middleware
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validate fields
    if (!email || !password) {
      res.status(400);
      throw new Error('Please enter both email and password');
    }

    // 2. Find user in database
    const user = await User.findOne({ email });

    // 3. Verify user and match hashed password
    if (user && (await user.matchPassword(password))) {
      res.status(200).json({
        success: true,
        message: 'Login successful!',
        data: {
          _id: user._id,
          username: user.username,
          email: user.email,
          token: generateToken(user._id)
        }
      });
    } else {
      res.status(401); // Unauthorized
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser
};
