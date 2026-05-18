/**
 * AI-Based Employee Performance Analytics & Recommendation System - Backend Entry Point
 * Technology Stack: Node.js, Express.js, MongoDB (Mongoose)
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const errorHandler = require('./middleware/errorMiddleware');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const aiRoutes = require('./routes/aiRoutes');

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB Atlas Database
connectDB();

const app = express();

// --- Standard Middleware Configurations ---

// Cross-Origin Resource Sharing to allow React frontend connection
app.use(cors());

// Parse incoming request bodies in JSON format
app.use(express.json());

// Parse URL-encoded payloads (useful for form submissions)
app.use(express.urlencoded({ extended: true }));

// --- API Endpoints ---

// Auth Routes
app.use('/api/auth', authRoutes);

// Employee Routes
app.use('/api/employees', employeeRoutes);

// AI Routes
app.use('/api/ai', aiRoutes);

// Simple Health Check Endpoint for testing & verification
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend server is running perfectly! Ready for database and router connections.',
    timestamp: new Date()
  });
});

// --- Custom Global Error Handler Middleware ---
// Keep this as the LAST middleware so it catches all unhandled controller exceptions!
app.use(errorHandler);

// Define PORT from .env or default to 5000 for local development
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 Server is listening on PORT ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  console.log(`🩺 Health check URL: http://localhost:${PORT}/api/health`);
  console.log(`====================================================`);
});
