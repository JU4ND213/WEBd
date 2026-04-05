import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiUsers, FiFileText, FiBarChart2, FiHardDrive } from 'react-icons/fi';
import reportService from '../services/reportService';

export default function ReportsPage() {
  const [stats, setStats] = useState(null);
  const [roleStats, setRoleStats] = useState([]);
  const [storageData, setStorageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [dashStats, roles, storage] = await Promise.all([
        reportService.getDashboardStats(),
        reportService.getUsersByRole(),
        reportService.getStorageReport()
      ]);

      setStats(dashStats);
      setRoleStats(roles);
      setStorageData(storage);
    } catch (error) {
      toast.error('Error al cargar reportes');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-center">Cargando reportes...</div>;
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Reportes y Análisis</h1>

      {/* Tabs */}
      <div className="mb-6 flex gap-4 border-b">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'overview'
              ? 'border-b-2 border-green-600 text-green-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Resumen
        </button>
        <button
          onClick={() => setActiveTab('detailed')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'detailed'
              ? 'border-b-2 border-green-600 text-green-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Detallado
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Dashboard Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Usuarios</p>
                  <p className="text-3xl font-bold text-gray-800">{stats?.totalUsers || 0}</p>
                </div>
                <FiUsers className="text-4xl text-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Documentos</p>
                  <p className="text-3xl font-bold text-gray-800">{stats?.totalDocuments || 0}</p>
                </div>
                <FiFileText className="text-4xl text-green-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Contenidos Publicados</p>
                  <p className="text-3xl font-bold text-gray-800">{stats?.totalContents || 0}</p>
                </div>
                <FiBarChart2 className="text-4xl text-yellow-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Activos Últimos 30 días</p>
                  <p className="text-3xl font-bold text-gray-800">{stats?.activeUsersLast30Days || 0}</p>
                </div>
                <FiUsers className="text-4xl text-purple-500" />
              </div>
            </div>
          </div>

          {/* Storage Info */}
          {storageData && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <FiHardDrive /> Almacenamiento
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-gray-600 text-sm">Tamaño Total</p>
                  <p className="text-2xl font-bold">{storageData.totalSizeMB} MB</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Total Documentos</p>
                  <p className="text-2xl font-bold">{storageData.totalDocuments}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Tamaño Promedio</p>
                  <p className="text-2xl font-bold">{(storageData.avgSizeBytes / 1024).toFixed(2)} KB</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Tamaño Máximo</p>
                  <p className="text-2xl font-bold">{(storageData.maxSizeBytes / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
              </div>
            </div>
          )}

          {/* Roles Distribution */}
          {roleStats.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Distribución por Rol</h2>
              <div className="space-y-3">
                {roleStats.map((role) => (
                  <div key={role.role} className="flex items-center justify-between">
                    <span className="font-medium text-gray-700">{role.role}</span>
                    <div className="flex items-center gap-3">
                      <div className="w-48 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{
                            width: `${(role.count / Math.max(...roleStats.map(r => r.count))) * 100}%`
                          }}
                        ></div>
                      </div>
                      <span className="font-bold text-gray-800 w-8 text-right">{role.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detailed Tab */}
      {activeTab === 'detailed' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Reportes Detallados</h2>
          <p className="text-gray-600">
            En esta sección puedes acceder a reportes más detallados:
          </p>
          <ul className="mt-4 space-y-2 text-gray-700">
            <li>✓ Actividad de usuarios</li>
            <li>✓ Documentos más descargados</li>
            <li>✓ Historial de auditoría</li>
            <li>✓ Análisis de contenidos</li>
            <li>✓ Estadísticas de almacenamiento</li>
          </ul>
        </div>
      )}
    </div>
  );
}
