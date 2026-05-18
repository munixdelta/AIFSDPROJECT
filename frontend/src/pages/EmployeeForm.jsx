/**
 * Employee Form Page Component
 * Handles creating new employee entries and updating existing employee parameters.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { addEmployee, getEmployees, updateEmployee } from '../services/employeeService';

const EmployeeForm = () => {
  const { id } = useParams(); // Capture employee ID if editing
  const isEditMode = !!id;
  
  const navigate = useNavigate();

  // Form Fields State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('IT'); // Default department
  const [skills, setSkills] = useState('');
  const [performanceScore, setPerformanceScore] = useState(0);
  const [experience, setExperience] = useState(0);

  // Status State
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch employee details if in edit mode
  useEffect(() => {
    if (isEditMode) {
      const fetchEmployee = async () => {
        try {
          setFetching(true);
          // Standard student practice: fetch all and find, or let's call getEmployees
          // and find the single employee to avoid writing a standalone single GET endpoint!
          // This keeps the backend super lightweight, which is very exam-friendly.
          const res = await getEmployees();
          
          if (res.success && res.data) {
            const emp = res.data.find((item) => item._id === id);
            if (emp) {
              setName(emp.name);
              setEmail(emp.email);
              setDepartment(emp.department);
              setSkills(emp.skills.join(', '));
              setPerformanceScore(emp.performanceScore);
              setExperience(emp.experience);
            } else {
              setErrorMsg('Employee record not found.');
            }
          }
        } catch (err) {
          console.error(err);
          setErrorMsg('Failed to load employee details.');
        } finally {
          setFetching(false);
        }
      };
      fetchEmployee();
    }
  }, [id, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // 1. Validation checks
    if (!name || !email || !department || !skills) {
      return setErrorMsg('Please fill in all required fields.');
    }

    if (performanceScore < 0 || performanceScore > 100) {
      return setErrorMsg('Performance score must be between 0 and 100.');
    }

    if (experience < 0) {
      return setErrorMsg('Years of experience cannot be negative.');
    }

    const employeeData = {
      name,
      email,
      department,
      skills,
      performanceScore: Number(performanceScore),
      experience: Number(experience)
    };

    try {
      setLoading(true);
      let res;
      if (isEditMode) {
        res = await updateEmployee(id, employeeData);
      } else {
        res = await addEmployee(employeeData);
      }

      if (res.success) {
        setSuccessMsg(isEditMode ? 'Employee updated successfully!' : 'Employee added successfully!');
        // Redirect to employee list after a short delay
        setTimeout(() => {
          navigate('/employees');
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Server error during form submission');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading employee profile...</p>
      </div>
    );
  }

  return (
    <div className="content-panel">
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEditMode ? '📝 Edit Employee Profile' : '➕ Register New Employee'}</h1>
          <p className="page-subtitle">
            {isEditMode ? 'Modify statistics and metrics for this employee' : 'Create a new employee profile with skill metrics'}
          </p>
        </div>
        <Link to="/employees" className="btn btn-secondary">
          ⬅️ Back to List
        </Link>
      </div>

      <div className="card" style={{ maxWidth: '650px', margin: '0 auto' }}>
        {errorMsg && (
          <div className="alert alert-error">
            <span>⚠️</span> {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="alert alert-success">
            <span>✅</span> {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid-2" style={{ gap: '1rem', marginBottom: '0.5rem' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Amit Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="e.g. amit@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading || isEditMode} /* Lock email in edit mode to maintain integrity */
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1rem', marginBottom: '0.5rem' }}>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select
                className="form-input"
                style={{ cursor: 'pointer' }}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                disabled={loading}
              >
                <option value="IT">Information Technology (IT)</option>
                <option value="HR">Human Resources (HR)</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Operations">Operations</option>
                <option value="Finance">Finance</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Years of Experience</label>
              <input
                type="number"
                min="0"
                step="1"
                className="form-input"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Skills (Comma Separated)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. React, Node.js, JavaScript, MongoDB"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              required
              disabled={loading}
            />
            <small className="form-help">Enter core skills separated by a comma (e.g. Python, SQL, Git)</small>
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label">Performance Evaluation Score (0 - 100)</label>
            <input
              type="number"
              min="0"
              max="100"
              className="form-input"
              value={performanceScore}
              onChange={(e) => setPerformanceScore(e.target.value)}
              required
              disabled={loading}
            />
            <small className="form-help">Assign a score out of 100 representing their latest review score</small>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <Link to="/employees" className="btn btn-secondary" style={{ minWidth: '100px' }}>
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" style={{ minWidth: '150px' }} disabled={loading}>
              {loading ? 'Saving Changes...' : isEditMode ? '💾 Save Changes' : '➕ Register'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;
