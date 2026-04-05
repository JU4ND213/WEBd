import React, { useState, useEffect } from 'react';
import projectService from '../services/projectService';
import clientService from '../services/clientService';
import toast from 'react-hot-toast';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', project_type: 'solar', status: 'pendiente', client_id: '', budget: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [projData, clientData] = await Promise.all([
        projectService.getProjects(),
        clientService.getClients()
      ]);
      setProjects(projData);
      setClients(clientData);
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await projectService.createProject(formData);
      toast.success('Proyecto creado exitosamente');
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Error al crear proyecto');
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'finalizado': return 'bg-green-100 text-green-800';
      case 'en progreso': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Proyectos Renovables</h1>
        <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">
          Nuevo Proyecto
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Presupuesto</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="5" className="px-6 py-4 text-center">Cargando...</td></tr>
            ) : projects.length === 0 ? (
              <tr><td colSpan="5" className="px-6 py-4 text-center">No hay proyectos registrados</td></tr>
            ) : (
              projects.map(project => (
                <tr key={project.id}>
                  <td className="px-6 py-4 whitespace-nowrap font-medium">{project.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{project.client_name || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap capitalize">{project.project_type}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(project.status)}`}>
                      {project.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">${project.budget || '0'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Crear Proyecto</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Nombre</label>
                <input required className="shadow appearance-none border rounded w-full py-2 px-3" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Cliente</label>
                <select className="shadow appearance-none border rounded w-full py-2 px-3" value={formData.client_id} onChange={e => setFormData({...formData, client_id: e.target.value})}>
                  <option value="">Seleccione un cliente (Opcional)</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="mb-4 flex space-x-4">
                <div className="w-1/2">
                  <label className="block text-gray-700 text-sm font-bold mb-2">Tipo</label>
                  <select required className="shadow appearance-none border rounded w-full py-2 px-3" value={formData.project_type} onChange={e => setFormData({...formData, project_type: e.target.value})}>
                    <option value="solar">Solar</option>
                    <option value="eólico">Eólico</option>
                    <option value="hidroeléctrico">Hidroeléctrico</option>
                  </select>
                </div>
                <div className="w-1/2">
                  <label className="block text-gray-700 text-sm font-bold mb-2">Presupuesto</label>
                  <input type="number" className="shadow appearance-none border rounded w-full py-2 px-3" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} />
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="bg-gray-400 text-white px-4 py-2 rounded mr-2 hover:bg-gray-500">Cancelar</button>
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
