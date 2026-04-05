import React, { useEffect, useState } from 'react';
import contentService from '../services/contentService';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';

export default function ContentsPage() {
  const { user } = useAuthStore();
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ title: '', category: 'General', body: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  // Check roles
  const isAdmin = user?.roles?.includes('admin');
  const isManager = user?.roles?.includes('manager');
  const canCreate = isAdmin || isManager;
  const canEdit = isAdmin || isManager;
  const canDelete = isAdmin;

  const fetchContents = () => {
    setLoading(true);
    contentService.getContents()
      .then(data => {
        setContents(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching contents:', err);
        setError('Error al cargar contenidos.');
        setContents([]);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchContents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await contentService.updateContent(editingId, formData);
        toast.success('Contenido actualizado exitosamente');
      } else {
        await contentService.createContent(formData);
        toast.success('Contenido creado exitosamente');
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ title: '', category: 'General', body: '', description: '' });
      fetchContents();
    } catch (err) {
      console.error('Error saving content:', err);
      toast.error('Error al guardar el contenido');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (content) => {
    setEditingId(content.id);
    setFormData({
      title: content.title,
      category: content.category || 'General',
      body: content.body || '',
      description: content.description || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este contenido?')) {
      try {
        await contentService.deleteContent(id);
        toast.success('Contenido eliminado');
        fetchContents();
      } catch (err) {
        console.error('Error deleting content:', err);
        toast.error('Error al eliminar el contenido');
      }
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ title: '', category: 'General', body: '', description: '' });
    setShowModal(true);
  };

  if (loading && contents.length === 0) {
    return <div className="p-8 text-center text-gray-500">Cargando contenidos...</div>;
  }

  if (error && contents.length === 0) {
    return <div className="p-8 text-center text-red-500 font-medium">{error}</div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Gestión de Contenidos</h1>
        {canCreate && (
          <button 
            onClick={openCreateModal} 
            className="bg-green-700 text-white px-4 py-2 rounded shadow hover:bg-green-800 transition transform hover:scale-105 flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Nuevo Contenido
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {contents.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500 text-lg italic">No hay contenidos registrados aún.</p>
            {canCreate && (
              <button 
                onClick={openCreateModal}
                className="mt-4 text-green-700 font-medium hover:underline"
              >
                Crea el primero ahora
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Título</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Categoría</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Autor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                  {(canEdit || canDelete) && (
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {contents.map(c => (
                  <tr key={c.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{c.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {c.category || 'General'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{c.author_name || 'Sistema'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(c.created_at).toLocaleDateString()}
                    </td>
                    {(canEdit || canDelete) && (
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          {canEdit && (
                            <button 
                              onClick={() => handleEdit(c)}
                              className="text-indigo-600 hover:text-indigo-900 p-1"
                              title="Editar"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                              </svg>
                            </button>
                          )}
                          {canDelete && (
                            <button 
                              onClick={() => handleDelete(c.id)}
                              className="text-red-600 hover:text-red-900 p-1"
                              title="Eliminar"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-slide-in-down">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold text-gray-800">
                {editingId ? 'Editar Contenido' : 'Crear Nuevo Contenido'}
              </h2>
              <button 
                onClick={() => setShowModal(false)} 
                className="text-gray-400 hover:text-gray-600 font-bold text-xl"
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Título</label>
                <input 
                  required 
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition" 
                  value={formData.title} 
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  placeholder="Ej: Manual de Seguridad Solar"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Categoría</label>
                  <select 
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="General">General</option>
                    <option value="Tutorial">Tutorial</option>
                    <option value="Noticia">Noticia</option>
                    <option value="Documentación">Documentación</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Descripción Corta</label>
                  <input 
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition" 
                    value={formData.description} 
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    placeholder="Breve resumen..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Contenido (Cuerpo)</label>
                <textarea 
                  required 
                  rows="6"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition" 
                  value={formData.body} 
                  onChange={e => setFormData({...formData, body: e.target.value})}
                  placeholder="Escribe aquí el contenido completo..."
                ></textarea>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  className="px-6 py-2 rounded-lg text-gray-600 hover:bg-gray-100 font-medium transition"
                  disabled={submitting}
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 rounded-lg bg-green-700 text-white font-bold hover:bg-green-800 transition disabled:bg-gray-400"
                  disabled={submitting}
                >
                  {submitting ? 'Guardando...' : (editingId ? 'Actualizar' : 'Guardar Contenido')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

