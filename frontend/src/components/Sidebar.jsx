/**
 * Sidebar Navigation Component
 * Left-docked navigation bar with NavLinks and logout triggers.
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { logout, user } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">📈 Analytics System</div>
      </div>
      
      <nav style={{ flex: 1 }}>
        <ul className="sidebar-menu">
          <li>
            <NavLink 
              to="/" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              end
            >
              <span>📊</span> Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/employees" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span>👥</span> Employee List
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/add-employee" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span>➕</span> Add Employee
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/ai-recommendations" 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span>🤖</span> AI Recommendations
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button className="btn-logout" onClick={logout}>
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
