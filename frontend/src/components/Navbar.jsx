import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated, isManager } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold">
            GymReserve
          </Link>

          <div className="flex items-center space-x-6">
            <Link to="/" className="hover:text-blue-200">
              Browse Gyms
            </Link>

            {isAuthenticated ? (
              <>
                {isManager ? (
                  <Link to="/manager" className="hover:text-blue-200">
                    Manager Dashboard
                  </Link>
                ) : (
                  <Link to="/dashboard" className="hover:text-blue-200">
                    My Dashboard
                  </Link>
                )}

                <div className="flex items-center space-x-4">
                  {!isManager && (
                    <span className="bg-yellow-500 px-3 py-1 rounded-full text-sm font-semibold">
                      {user.credits} Credits
                    </span>
                  )}
                  <span className="text-sm">{user.name}</span>
                  <button
                    onClick={handleLogout}
                    className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-blue-200">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-blue-50"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
