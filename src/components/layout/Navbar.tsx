import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const onLoginPage = location.pathname === '/login';

  return (
    <header className="app-header">
      <div className="app-header-left">
        <span className="logo-pill">Finance Tracker</span>
        {user && !onLoginPage && (
          <>
            <Link to="/dashboard" className="header-link">
              Dashboard
            </Link>
            <Link to="/transactions" className="header-link">
              Transactions
            </Link>
          </>
        )}
      </div>

      <div className="app-header-right">
        {user && !onLoginPage && (
          <>
            <span className="header-username">Hi, {user.username}</span>
            <button className="btn btn-outline" onClick={logout}>
              Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default Navbar;
