// src/pages/DashboardPage.jsx
import React from 'react';
import { FiUsers, FiFileText, FiBook, FiTrendingUp } from 'react-icons/fi';
import useAuthStore from '../store/authStore';

export default function DashboardPage() {
  const { user } = useAuthStore();

  const stats = [
    { title: 'Usuarios Activos', value: '245', icon: FiUsers, color: 'bg-blue-500' },
    { title: 'Contenidos Publicados', value: '38', icon: FiFileText, color: 'bg-purple-500' },
    { title: 'Documentos', value: '156', icon: FiBook, color: 'bg-orange-500' },
    { title: 'Crecimiento', value: '12.5%', icon: FiTrendingUp, color: 'bg-green-500' }
  ];

  return (
    <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              Bienvenido, {user?.first_name}
            </h1>
            <p className="text-gray-600 mt-2">Panel de control principal del portal empresarial</p>
          </div>

          {/* Estadísticas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="bg-white rounded-lg shadow-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                      <p className="text-2xl font-bold text-gray-800 mt-2">{stat.value}</p>
                    </div>
                    <div className={`${stat.color} text-white p-3 rounded-full`}>
                      <Icon size={24} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Contenido adicional */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Actividades Recientes</h2>
              <div className="space-y-4">
                <p className="text-gray-600">No hay actividades recientes</p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Información del Sistema</h2>
              <div className="space-y-2 text-sm">
                <p><strong>Rol:</strong> {user?.roles?.join(', ') || 'No definido'}</p>
                <p><strong>Departamento:</strong> {user?.department || 'No especificado'}</p>
                <p><strong>Posición:</strong> {user?.position || 'No especificada'}</p>
              </div>
            </div>
          </div>
    </div>
  );
}
