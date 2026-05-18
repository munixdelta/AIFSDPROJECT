/**
 * Axios API Configuration
 * Creates a centralized HTTP client instance and injects the stored JWT token in headers.
 */

import axios from 'axios';

// Create a configured Axios instance
const API = axios.create({
  // Use Vite environment variable if deployed, otherwise fallback to local server
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// --- Axios Request Interceptor ---
// Automatically attaches the JWT bearer token to every request if it exists in localStorage
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;
