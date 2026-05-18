/**
 * Employee API Routes
 * Defines API routing paths and enforces JWT token verification.
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  addEmployee,
  getEmployees,
  searchEmployees,
  updateEmployee,
  deleteEmployee,
  getEmployeeRankings
} = require('../controllers/employeeController');

// --- Apply JWT Protection to All Endpoints below this line ---
router.use(protect);

// --- Static / Query Endpoints (MUST be declared BEFORE /:id) ---

// Route for searching employees: GET /api/employees/search?department=IT
router.get('/search', searchEmployees);

// Route for getting ranked employees: GET /api/employees/ranking
router.get('/ranking', getEmployeeRankings);

// --- Standard CRUD Endpoints ---

// Route for adding an employee (POST) & getting all employees (GET)
router.route('/')
  .post(addEmployee)
  .get(getEmployees);

// Route for updating (PUT) & deleting (DELETE) an employee by ID
router.route('/:id')
  .put(updateEmployee)
  .delete(deleteEmployee);

module.exports = router;
