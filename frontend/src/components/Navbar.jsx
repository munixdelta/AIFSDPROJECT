/**
 * Top Navbar Component
 * Displays application context title and logged-in user badge.
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user } = useAuth();

  return (
    <header className="top-navbar">
      <div className="navbar-brand">
        <span>⚡</span> AI Performance Analytics
      </div>
      <div className="navbar-user">
        {user && (
          <div className="user-badge">
            👤 Manager: {user.username || user.email}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
