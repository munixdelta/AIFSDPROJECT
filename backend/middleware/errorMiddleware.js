/**
 * Custom Error Handling Middleware
 * Catch-all helper to handle errors in controllers without crashing the server.
 * Returns standard JSON response with status codes.
 */

const errorHandler = (err, req, res, next) => {
  // If the response status is still 200 (OK), default to 500 (Internal Server Error)
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    // Only show detailed stack trace in development mode for easy debugging
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};

module.exports = errorHandler;
