import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { NavLink } from 'react-router-dom';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-slate-900 text-white shadow-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 font-extrabold px-3 py-1 rounded text-lg tracking-wider">
            LECO
          </div>
          <span className="font-semibold text-lg text-slate-100">Bill Payment Gap Analytics</span>
        </div>
        
        {isAuthenticated && user && (
          <div className="flex items-center space-x-4">
            <nav className="hidden md:flex items-center space-x-2">
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `rounded-lg px-3 py-1.5 text-sm font-medium transition ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/reports"
                className={({ isActive }) => `rounded-lg px-3 py-1.5 text-sm font-medium transition ${isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                Reports
              </NavLink>
            </nav>
            <div className="text-right">
              <p className="text-sm font-medium text-slate-200">{user.username}</p>
              <span className="inline-block text-xs bg-blue-900/60 text-blue-300 px-2 py-0.5 rounded font-mono uppercase">
                {user.role}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 transition duration-150"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
