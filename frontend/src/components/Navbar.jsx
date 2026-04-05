// src/components/Navbar.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiLogOut, FiMenu, FiX, FiUser } from 'react-icons/fi';
import AccessibilityControls from './AccessibilityControls';
import useAuthStore from '../store/authStore';

export default function Navbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-green-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/dashboard" className="font-bold text-xl flex items-center">
            <div className="w-8 h-8 bg-green-400 rounded-full mr-2"></div>
            Renewable Portal
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <AccessibilityControls />
            {user && (
              <>
                <span className="text-sm font-medium">Bienvenido, {user.first_name}</span>
                <Link to="/profile" className="hover:bg-green-600 px-3 py-2 rounded flex items-center transition">
                  <FiUser className="mr-2" />
                  Perfil
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded flex items-center transition shadow-sm"
                >
                  <FiLogOut className="mr-2" />
                  Salir
                </button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-white"
          >
            {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden pb-4">
            {user && (
              <>
                <Link to="/profile" className="block px-3 py-2 hover:bg-green-600 rounded">
                  Perfil
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-3 py-2 bg-red-600 hover:bg-red-700 rounded mt-2"
                >
                  Salir
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
