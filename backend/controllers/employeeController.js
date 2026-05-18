/**
 * Employee Controller
 * Handles CRUD operations and analytical queries for employees.
 */

const Employee = require('../models/Employee');

/**
 * @desc    Create a new employee
 * @route   POST /api/employees
 * @access  Private (Protected by JWT)
 */
const addEmployee = async (req, res, next) => {
  try {
    const { name, email, department, skills, performanceScore, experience } = req.body;

    // 1. Basic validation
    if (!name || !email || !department || !skills || performanceScore === undefined || experience === undefined) {
      res.status(400);
      throw new Error('Please fill in all employee fields: name, email, department, skills, performanceScore, experience');
    }

    // 2. Validate email uniqueness
    const employeeExists = await Employee.findOne({ email });
    if (employeeExists) {
      res.status(400);
      throw new Error('An employee with this email already exists');
    }

    // 3. Process skills: Convert comma-separated string to array if necessary
    let processedSkills = skills;
    if (typeof skills === 'string') {
      processedSkills = skills.split(',').map((skill) => skill.trim()).filter((skill) => skill !== '');
    }

    // 4. Create employee record in database
    const employee = await Employee.create({
      name,
      email,
      department,
      skills: processedSkills,
      performanceScore: Number(performanceScore),
      experience: Number(experience)
    });

    res.status(201).json({
      success: true,
      message: 'Employee registered successfully!',
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all employees
 * @route   GET /api/employees
 * @access  Private (Protected by JWT)
 */
const getEmployees = async (req, res, next) => {
  try {
    // Fetch all records, sorted by creation date (newest first)
    const employees = await Employee.find({}).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search employees by department (Case-Insensitive)
 * @route   GET /api/employees/search
 * @access  Private (Protected by JWT)
 */
const searchEmployees = async (req, res, next) => {
  try {
    const { department } = req.query;

    if (!department) {
      res.status(400);
      throw new Error('Please provide a department query parameter (e.g. ?department=IT)');
    }

    // Use regular expression for case-insensitive search
    const employees = await Employee.find({
      department: { $regex: department, $options: 'i' }
    });

    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update employee details
 * @route   PUT /api/employees/:id
 * @access  Private (Protected by JWT)
 */
const updateEmployee = async (req, res, next) => {
  try {
    const { name, email, department, skills, performanceScore, experience } = req.body;

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      res.status(404);
      throw new Error('Employee not found');
    }

    // Process skills if passed as a string
    let processedSkills = skills;
    if (skills && typeof skills === 'string') {
      processedSkills = skills.split(',').map((skill) => skill.trim()).filter((skill) => skill !== '');
    }

    // Update fields if provided in request body, otherwise keep existing values
    employee.name = name || employee.name;
    employee.email = email || employee.email;
    employee.department = department || employee.department;
    employee.skills = processedSkills || employee.skills;
    employee.performanceScore = performanceScore !== undefined ? Number(performanceScore) : employee.performanceScore;
    employee.experience = experience !== undefined ? Number(experience) : employee.experience;

    const updatedEmployee = await employee.save();

    res.status(200).json({
      success: true,
      message: 'Employee details updated successfully!',
      data: updatedEmployee
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an employee
 * @route   DELETE /api/employees/:id
 * @access  Private (Protected by JWT)
 */
const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      res.status(404);
      throw new Error('Employee not found');
    }

    await Employee.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Employee record deleted successfully!'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Employee Rankings based on Performance Score (Descending)
 * @route   GET /api/employees/ranking
 * @access  Private (Protected by JWT)
 */
const getEmployeeRankings = async (req, res, next) => {
  try {
    // Fetch all employees sorted by performanceScore in descending order
    // In case of a tie in performanceScore, sort by experience (higher first)
    const rankedEmployees = await Employee.find({}).sort({
      performanceScore: -1,
      experience: -1
    });

    res.status(200).json({
      success: true,
      count: rankedEmployees.length,
      data: rankedEmployees
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addEmployee,
  getEmployees,
  searchEmployees,
  updateEmployee,
  deleteEmployee,
  getEmployeeRankings
};
