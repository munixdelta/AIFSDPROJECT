/**
 * Dashboard Page Component
 * Renders statistical metrics, employee performance leaderboard, and recent activity audits.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getEmployees, getRankings } from '../services/employeeService';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State Variables
  const [employees, setEmployees] = useState([]);
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Dashboard Stats
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [avgScore, setAvgScore] = useState(0);
  const [highPerformersCount, setHighPerformersCount] = useState(0);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setErrorMsg('');
        
        // Fetch all employees and sorted rankings in parallel
        const [empRes, rankRes] = await Promise.all([
          getEmployees(),
          getRankings()
        ]);

        if (empRes.success && empRes.data) {
          const empList = empRes.data;
          setEmployees(empList);
          setTotalEmployees(empList.length);

          // Calculate Average Score
          if (empList.length > 0) {
            const sum = empList.reduce((acc, curr) => acc + curr.performanceScore, 0);
            setAvgScore(Math.round(sum / empList.length));
          } else {
            setAvgScore(0);
          }

          // Calculate High Performers (Score >= 85)
          const highCount = empList.filter((emp) => emp.performanceScore >= 85).length;
          setHighPerformersCount(highCount);
        }

        if (rankRes.success && rankRes.data) {
          setRankings(rankRes.data.slice(0, 3)); // Store top 3 for dashboard billboard
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Generating performance statistics...</p>
      </div>
    );
  }

  return (
    <div className="content-panel">
      {/* Welcome Banner */}
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title">📈 Analytics Command Center</h1>
          <p className="page-subtitle">Welcome back, {user?.username}! Here is your organization's talent performance summary.</p>
        </div>
        <Link to="/add-employee" className="btn btn-primary">
          ➕ Register Talent
        </Link>
      </div>

      {errorMsg && (
        <div className="alert alert-error">
          <span>⚠️</span> {errorMsg}
        </div>
      )}

      {/* Metrics Counter Grid */}
      <div className="grid-3">
        {/* Total Employees */}
        <div className="card metric-card">
          <div>
            <span className="metric-label">Staff Strength</span>
            <div className="metric-value">{totalEmployees}</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Total Active Profiles</p>
          </div>
          <div className="metric-icon-box metric-icon-primary">
            <span>👥</span>
          </div>
        </div>

        {/* Average Performance Score */}
        <div className="card metric-card">
          <div>
            <span className="metric-label">Avg. Review Index</span>
            <div className="metric-value">{avgScore}%</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Company-wide Average</p>
          </div>
          <div className="metric-icon-box metric-icon-success">
            <span>📊</span>
          </div>
        </div>

        {/* Elite High Performers */}
        <div className="card metric-card">
          <div>
            <span className="metric-label">High Performers</span>
            <div className="metric-value">{highPerformersCount}</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Score of 85 or above</p>
          </div>
          <div className="metric-icon-box metric-icon-warning">
            <span>👑</span>
          </div>
        </div>
      </div>

      {/* Leaderboard and Recent Activity Grid */}
      <div className="grid-1-2">
        {/* Top Performer Rankings BillBoard */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="widget-header">
            <span className="widget-title">👑 Top Performer Billboard</span>
            <Link to="/employees" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600' }}>View All</Link>
          </div>
          {rankings.length === 0 ? (
            <p style={{ margin: 'auto 0', color: 'var(--text-muted)', textAlign: 'center' }}>No employee rankings available yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1, justifyContent: 'center' }}>
              {rankings.map((emp, index) => (
                <div 
                  key={emp._id} 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between', 
                    padding: '0.85rem 1rem', 
                    backgroundColor: index === 0 ? 'rgba(99, 102, 241, 0.05)' : '#f8fafc',
                    borderRadius: 'var(--radius-sm)',
                    borderLeft: index === 0 ? '4px solid var(--primary)' : '1px solid var(--border-color)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className="rank-number">{index + 1}</span>
                    <div>
                      <h4 style={{ fontSize: '0.9rem', color: 'var(--text-dark)' }}>{emp.name}</h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{emp.department}</p>
                    </div>
                  </div>
                  <span className="badge badge-green">{emp.performanceScore}%</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Active Registrations */}
        <div className="card">
          <div className="widget-header">
            <span className="widget-title">⏱️ Recently Registered Talent</span>
            <Link to="/employees" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600' }}>Manage All</Link>
          </div>
          {employees.length === 0 ? (
            <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
              No employees registered. Register some to see quick updates!
            </div>
          ) : (
            <div className="table-container" style={{ margin: 0, border: 'none', boxShadow: 'none' }}>
              <table className="custom-table" style={{ fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Experience</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.slice(0, 3).map((emp) => (
                    <tr key={emp._id}>
                      <td style={{ fontWeight: '600' }}>{emp.name}</td>
                      <td>
                        <span className="badge badge-primary" style={{ padding: '0.15rem 0.45rem' }}>{emp.department}</span>
                      </td>
                      <td>{emp.experience} yrs</td>
                      <td style={{ fontWeight: '700', color: emp.performanceScore >= 80 ? 'var(--success)' : 'var(--warning)' }}>
                        {emp.performanceScore}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* AI Recommendation Quick Action Jumbotron */}
      <div className="card ai-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2rem' }}>
        <div style={{ maxWidth: '75%' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.4rem', color: 'var(--text-dark)' }}>
            🤖 AI-Powered Promotions & Skill Recommendations
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
            Run the advanced machine-learning model on your employees to get instant recommendations on eligibility for promotions, 
            personalized training path suggests, and critical evaluations on missing corporate skillsets.
          </p>
        </div>
        <button 
          onClick={() => navigate('/ai-recommendations')} 
          className="btn btn-primary"
          style={{ padding: '0.8rem 1.5rem', whiteSpace: 'nowrap' }}
        >
          🚀 Launch AI Engine
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
