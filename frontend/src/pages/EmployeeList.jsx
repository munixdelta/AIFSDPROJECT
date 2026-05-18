/**
 * Employee List Page Component
 * Renders all employee profiles, manages case-insensitive searches, and coordinates deletions.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getEmployees, deleteEmployee, searchEmployees } from '../services/employeeService';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [searchDept, setSearchDept] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const navigate = useNavigate();

  // Load employees from the server
  const loadEmployees = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await getEmployees();
      if (res.success && res.data) {
        setEmployees(res.data);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load employee list from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  // Handle Search by Department
  const handleSearch = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!searchDept.trim()) {
      return loadEmployees(); // Load all if query is empty
    }

    try {
      setLoading(true);
      const res = await searchEmployees(searchDept.trim());
      if (res.success && res.data) {
        setEmployees(res.data);
        setSuccessMsg(`Found ${res.count} employees in department "${searchDept}".`);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Search failed.');
    } finally {
      setLoading(false);
    }
  };

  // Clear Search & Refresh list
  const handleClear = () => {
    setSearchDept('');
    setSuccessMsg('');
    loadEmployees();
  };

  // Delete an Employee
  const handleDelete = async (id, name) => {
    const confirmDelete = window.confirm(`Are you sure you want to permanently delete employee "${name}"?`);
    if (!confirmDelete) return;

    try {
      setSubmitting(true);
      setErrorMsg('');
      setSuccessMsg('');
      const res = await deleteEmployee(id);
      
      if (res.success) {
        setSuccessMsg(`Successfully deleted employee "${name}".`);
        // Filter out from local state instantly to provide snappy response
        setEmployees(employees.filter((emp) => emp._id !== id));
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to delete employee record.');
    } finally {
      setSubmitting(false);
    }
  };

  // Helper to format the performance score color badge
  const renderScoreBadge = (score) => {
    if (score >= 90) {
      return <span className="badge badge-green">🌟 {score} (Excellent)</span>;
    } else if (score >= 80) {
      return <span className="badge badge-green">✔️ {score} (High)</span>;
    } else if (score >= 60) {
      return <span className="badge badge-amber">⚠️ {score} (Moderate)</span>;
    } else {
      return <span className="badge badge-red">🚨 {score} (Needs Support)</span>;
    }
  };

  return (
    <div className="content-panel">
      <div className="page-header">
        <div>
          <h1 className="page-title">👥 Employee Records directory</h1>
          <p className="page-subtitle">Manage, view, and search your organization's talent database</p>
        </div>
        <Link to="/add-employee" className="btn btn-primary">
          ➕ Register Employee
        </Link>
      </div>

      {/* Search & Filter Row */}
      <form onSubmit={handleSearch} className="filters-container">
        <div className="search-input-group">
          <span className="search-icon-placeholder">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search by Department (e.g. IT, HR, Marketing)..."
            value={searchDept}
            onChange={(e) => setSearchDept(e.target.value)}
          />
        </div>
        <div className="filters-group">
          <button type="submit" className="btn btn-secondary">
            Apply Filter
          </button>
          {searchDept && (
            <button type="button" className="btn btn-danger btn-sm" onClick={handleClear} style={{ display: 'flex', alignItems: 'center' }}>
              Clear
            </button>
          )}
        </div>
      </form>

      {/* Notifications */}
      {errorMsg && (
        <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
          <span>⚠️</span> {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>
          <span>✅</span> {successMsg}
        </div>
      )}

      {/* Table Section */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Fetching active employee records...</p>
        </div>
      ) : employees.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            No employee records found matching the query.
          </p>
          <Link to="/add-employee" className="btn btn-primary">
            Register First Employee
          </Link>
        </div>
      ) : (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Skills</th>
                <th>Exp. (Yrs)</th>
                <th>Performance Score</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id}>
                  <td style={{ fontWeight: '600', color: 'var(--text-dark)' }}>{emp.name}</td>
                  <td>{emp.email}</td>
                  <td>
                    <span className="badge badge-primary">{emp.department}</span>
                  </td>
                  <td>
                    <div className="skills-list">
                      {emp.skills.map((skill, index) => (
                        <span key={index} className="skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td style={{ fontWeight: '500' }}>{emp.experience} yrs</td>
                  <td>{renderScoreBadge(emp.performanceScore)}</td>
                  <td style={{ textAlign: 'center' }}>
                    <div className="table-actions" style={{ justifyContent: 'center' }}>
                      <button 
                        onClick={() => navigate(`/ai-recommendations?id=${emp._id}`)}
                        className="btn btn-secondary btn-sm"
                        title="AI Analysis Summary"
                        style={{ borderColor: 'var(--primary)', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '2px' }}
                      >
                        🤖 AI Rec
                      </button>
                      <button 
                        onClick={() => navigate(`/edit-employee/${emp._id}`)}
                        className="btn btn-secondary btn-sm"
                        title="Edit Profile"
                      >
                        📝 Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(emp._id, emp.name)}
                        className="btn btn-danger btn-sm"
                        disabled={submitting}
                        title="Delete Record"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EmployeeList;
