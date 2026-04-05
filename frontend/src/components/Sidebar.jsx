// src/components/Sidebar.jsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FiHome,
  FiUsers,
  FiFileText,
  FiSettings,
  FiBook,
  FiBarChart2,
  FiBriefcase,
  FiTarget,
  FiFolder
} from 'react-icons/fi';
import useAuthStore from '../store/authStore';

export default function Sidebar() {
  const location = useLocation();
  const { user } = useAuthStore();
  const isAdmin = user?.roles?.includes('admin');
  const isManager = user?.roles?.includes('manager');

  const isActive = (path) => {
    return location.pathname.startsWith(path) ? 'bg-green-200 text-green-900 border-r-4 border-green-700' : '';
  };

  return (
    <div className="bg-gray-800 text-white w-64 min-h-screen shadow-lg">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-bold">Portal Empresarial</h1>
      </div>

      <nav className="mt-6 flex flex-col space-y-2 px-4">
        <Link
          to="/dashboard"
          className={`flex items-center px-4 py-3 rounded-lg hover:bg-gray-700 transition ${isActive('/dashboard')}`}
        >
          <FiHome className="mr-3" />
          Dashboard
        </Link>

        {(isAdmin || isManager) && (
          <>
            <Link
              to="/users"
              className={`flex items-center px-4 py-3 rounded-lg hover:bg-gray-700 transition ${isActive('/users')}`}
            >
              <FiUsers className="mr-3" />
              Gestión de Usuarios
            </Link>

            <Link
              to="/contents"
              className={`flex items-center px-4 py-3 rounded-lg hover:bg-gray-700 transition ${isActive('/contents')}`}
            >
              <FiFileText className="mr-3" />
              Contenidos
            </Link>
          </>
        )}

        <Link
          to="/documents"
          className={`flex items-center px-4 py-3 rounded-lg hover:bg-gray-700 transition ${isActive('/documents')}`}
        >
          <FiBook className="mr-3" />
          Documentos
        </Link>

        <Link
          to="/reports"
          className={`flex items-center px-4 py-3 rounded-lg hover:bg-gray-700 transition ${isActive('/reports')}`}
        >
          <FiBarChart2 className="mr-3" />
          Reportes
        </Link>

        {isAdmin && (
          <Link
            to="/settings"
            className={`flex items-center px-4 py-3 rounded-lg hover:bg-gray-700 transition ${isActive('/settings')}`}
          >
            <FiSettings className="mr-3" />
            Configuración
          </Link>
        )}

        {/* Secciones ERP */}
        <div className="mt-4 pt-4 border-t border-gray-700">
          <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Módulos ERP</p>
          <Link
            to="/clients"
            className={`flex items-center px-4 py-3 rounded-lg hover:bg-gray-700 transition ${isActive('/clients')}`}
          >
            <FiBriefcase className="mr-3" />
            Clientes
          </Link>

          <Link
            to="/projects"
            className={`flex items-center px-4 py-3 rounded-lg hover:bg-gray-700 transition ${isActive('/projects')}`}
          >
            <FiFolder className="mr-3" />
            Proyectos
          </Link>

          <Link
            to="/bsc"
            className={`flex items-center px-4 py-3 rounded-lg hover:bg-gray-700 transition border border-gray-700 hover:border-green-500 mt-2 ${isActive('/bsc')}`}
          >
            <FiTarget className="mr-3 text-green-400" />
            Balanced Scorecard
          </Link>
        </div>
      </nav>
    </div>
  );
}
