/**
 * Employee API Service
 * Wraps all CRUD, search, and ranking endpoints.
 */

import API from './api';

// Get all employees
export const getEmployees = async () => {
  const response = await API.get('/employees');
  return response.data;
};

// Add a new employee
export const addEmployee = async (employeeData) => {
  const response = await API.post('/employees', employeeData);
  return response.data;
};

// Search employees by department
export const searchEmployees = async (department) => {
  const response = await API.get(`/employees/search?department=${department}`);
  return response.data;
};

// Update employee details (like performanceScore)
export const updateEmployee = async (id, employeeData) => {
  const response = await API.put(`/employees/${id}`, employeeData);
  return response.data;
};

// Delete employee record
export const deleteEmployee = async (id) => {
  const response = await API.delete(`/employees/${id}`);
  return response.data;
};

// Get ranked employees (sorted by score)
export const getRankings = async () => {
  const response = await API.get('/employees/ranking');
  return response.data;
};
