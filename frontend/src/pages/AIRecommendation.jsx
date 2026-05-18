/**
 * AI Recommendations Page Component
 * Allows managers to run structured AI evaluations on selected employees.
 */

import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { getEmployees } from '../services/employeeService';
import { getAIRecommendations } from '../services/aiService';

// Helper hook to parse query parameters from the URL
const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

const AIRecommendation = () => {
  const query = useQuery();
  const employeeIdParam = query.get('id'); // Get 'id' parameter from query URL if present

  // State Variables
  const [employees, setEmployees] = useState([]);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [selectedEmpDetail, setSelectedEmpDetail] = useState(null);
  
  // Response states
  const [loading, setLoading] = useState(false);
  const [fetchingEmployees, setFetchingEmployees] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [aiData, setAiData] = useState(null);

  // Fetch employees list to populate dropdown
  useEffect(() => {
    const fetchEmployeesList = async () => {
      try {
        setFetchingEmployees(true);
        const res = await getEmployees();
        if (res.success && res.data) {
          setEmployees(res.data);
          
          // If ID param is in the URL, automatically select that employee
          if (employeeIdParam) {
            const foundEmp = res.data.find((emp) => emp._id === employeeIdParam);
            if (foundEmp) {
              setSelectedEmpId(employeeIdParam);
              setSelectedEmpDetail(foundEmp);
            }
          }
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('Failed to load employee list.');
      } finally {
        setFetchingEmployees(false);
      }
    };
    fetchEmployeesList();
  }, [employeeIdParam]);

  // Handle manual select change
  const handleSelectChange = (e) => {
    const id = e.target.value;
    setSelectedEmpId(id);
    setAiData(null); // Clear previous AI outputs
    setErrorMsg('');

    if (id) {
      const foundEmp = employees.find((emp) => emp._id === id);
      setSelectedEmpDetail(foundEmp);
    } else {
      setSelectedEmpDetail(null);
    }
  };

  // Run AI Recommendation Engine
  const handleRunAI = async () => {
    if (!selectedEmpId) {
      return setErrorMsg('Please select an employee first.');
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setAiData(null);

      const res = await getAIRecommendations(selectedEmpId);
      if (res.success && res.data) {
        setAiData(res.data);
      } else {
        setErrorMsg('Failed to fetch recommendations.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(
        err.response?.data?.message || 
        'Could not connect to the AI service. Please verify your OpenRouter API Key in the backend .env.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="content-panel">
      <div className="page-header">
        <div>
          <h1 className="page-title">🤖 AI Recommendation engine</h1>
          <p className="page-subtitle">Utilize Artificial Intelligence to generate talent feedback, gap evaluations, and promotions</p>
        </div>
        <Link to="/employees" className="btn btn-secondary">
          👥 Employee list
        </Link>
      </div>

      {/* Select Box Widget */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '1rem', color: 'var(--text-dark)' }}>
          Select Employee for Deep AI Evaluation
        </h3>
        
        {errorMsg && (
          <div className="alert alert-error" style={{ marginBottom: '1.25rem' }}>
            <span>⚠️</span> {errorMsg}
          </div>
        )}

        {fetchingEmployees ? (
          <p>Loading employee data...</p>
        ) : (
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <select 
              className="filter-select"
              value={selectedEmpId}
              onChange={handleSelectChange}
              disabled={loading}
              style={{ flex: 1, minWidth: '280px', padding: '0.75rem' }}
            >
              <option value="">-- Choose Employee to Evaluate --</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.department}) - Score: {emp.performanceScore}%
                </option>
              ))}
            </select>
            
            <button 
              onClick={handleRunAI} 
              className="btn btn-primary"
              disabled={!selectedEmpId || loading}
              style={{ padding: '0.75rem 2rem' }}
            >
              {loading ? '🤖 Running AI Model...' : '🚀 Evaluate Profile'}
            </button>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="card loading-container" style={{ padding: '4rem' }}>
          <div className="spinner"></div>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Synthesizing Evaluation Metrics...</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Feeding skills matrix and experience parameters into the OpenRouter model to build suggestions. This takes a few seconds...
          </p>
        </div>
      )}

      {/* Selected Employee Summary Card (Displays before running AI) */}
      {!loading && selectedEmpDetail && !aiData && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
          <h3>Ready to Evaluate: {selectedEmpDetail.name}</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '0.95rem' }}>
            Registered in <strong>{selectedEmpDetail.department}</strong> department with <strong>{selectedEmpDetail.experience} years</strong> of experience.<br />
            Current performance score: <strong>{selectedEmpDetail.performanceScore}/100</strong>.<br />
            Registered skills: {selectedEmpDetail.skills.join(', ')}.
          </p>
          <button 
            onClick={handleRunAI} 
            className="btn btn-primary" 
            style={{ marginTop: '1.5rem', padding: '0.75rem 2rem' }}
          >
            Start Analysis Now
          </button>
        </div>
      )}

      {/* AI Recommendation Result Displays */}
      {!loading && aiData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Header Card Summary */}
          <div className="card ai-card" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', padding: '2rem' }}>
            <div style={{ fontSize: '2.5rem' }}>🤖</div>
            <div>
              <h2 style={{ fontSize: '1.4rem', color: 'var(--text-dark)' }}>AI Analysis Results: {selectedEmpDetail?.name}</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Evaluated by AI Engine based on: {selectedEmpDetail?.skills.join(', ')} | Score: {selectedEmpDetail?.performanceScore}%
              </p>
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: 0 }}>
            {/* 1. Promotion Analysis Card */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="widget-header">
                <span className="widget-title">🏆 Promotion & Career Path Eligibility</span>
                <span 
                  className={`badge ${
                    aiData.promotionStatus.toLowerCase().includes('highly') || 
                    aiData.promotionStatus.toLowerCase().includes('yes') ||
                    aiData.promotionStatus.toLowerCase().includes('eligible') 
                      ? 'badge-green' 
                      : 'badge-amber'
                  }`}
                  style={{ textTransform: 'uppercase' }}
                >
                  {aiData.promotionStatus}
                </span>
              </div>
              <p className="ai-rec-content" style={{ flex: 1, lineHeight: '1.6' }}>
                {aiData.promotionJustification}
              </p>
            </div>

            {/* 2. Skills Gap Card */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="widget-header">
                <span className="widget-title">🔍 Skills Gap & Missing Capabilities</span>
                <span className="badge badge-red">GAP ANALYSIS</span>
              </div>
              <div style={{ flex: 1 }}>
                <p className="ai-rec-content">The employee shows strong expertise but lacks critical proficiencies to reach the next tier:</p>
                <ul className="bullet-list">
                  {aiData.skillsGap.map((skill, index) => (
                    <li key={index} style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                      🔴 <strong>{skill}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid-2">
            {/* 3. Training & Courses Card */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="widget-header">
                <span className="widget-title">📚 Recommended Learning Pathways</span>
                <span className="badge badge-primary">COURSES</span>
              </div>
              <div style={{ flex: 1 }}>
                <p className="ai-rec-content">To address gaps and prepare for higher roles, we suggest completing these targets:</p>
                <ul className="bullet-list" style={{ gap: '0.5rem' }}>
                  {aiData.trainingSuggestions.map((course, index) => (
                    <li key={index} style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                      📘 <strong>{course}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 4. Manager Feedback Card */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="widget-header">
                <span className="widget-title">💬 Auto-Generated Manager Feedback</span>
                <span className="badge badge-primary">VIVA READY</span>
              </div>
              <p className="ai-rec-content" style={{ fontStyle: 'italic', flex: 1, padding: '1rem', backgroundColor: '#f1f5f9', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--primary)' }}>
                "{aiData.feedback}"
              </p>
              <button 
                className="btn btn-secondary btn-sm" 
                style={{ marginTop: '1rem', alignSelf: 'flex-end' }}
                onClick={() => {
                  navigator.clipboard.writeText(aiData.feedback);
                  alert('Feedback copied to clipboard!');
                }}
              >
                📋 Copy Feedback
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default AIRecommendation;
