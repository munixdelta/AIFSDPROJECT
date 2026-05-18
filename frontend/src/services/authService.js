/**
 * Authentication API Service
 * Wraps login and signup endpoints.
 */

import API from './api';

// Register a new user
export const signup = async (username, email, password) => {
  const response = await API.post('/auth/signup', { username, email, password });
  return response.data;
};

// Authenticate user
export const login = async (email, password) => {
  const response = await API.post('/auth/login', { email, password });
  return response.data;
};
