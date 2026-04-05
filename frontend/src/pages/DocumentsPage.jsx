import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiTrash2, FiDownload } from 'react-icons/fi';
import documentService from '../services/documentService';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const docs = await documentService.getDocuments();
      setDocuments(docs);
    } catch (error) {
      toast.error('Error al cargar documentos');
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Por favor selecciona un archivo');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title || file.name);
      formData.append('description', '');

      // Send FormData without setting Content-Type header (browser/axios will set it correctly)
      await documentService.uploadDocument(formData);
      toast.success('Documento subido exitosamente');
      setFile(null);
      setTitle('');
      fetchDocuments();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.message || 'Error al subir documento');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este documento?')) return;

    try {
      await documentService.deleteDocument(id);
      toast.success('Documento eliminado');
      fetchDocuments();
    } catch (error) {
      toast.error('Error al eliminar documento');
    }
  };

  const handleDownload = async (id) => {
    try {
      await documentService.downloadDocument(id);
      toast.success('Descarga iniciada');
    } catch (error) {
      toast.error('Error al descargar documento');
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Documentos</h1>

      {/* Upload Form */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Subir Documento</h2>
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Título (opcional)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nombre del documento"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Archivo</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full px-4 py-2 border rounded-lg"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.jpg,.png"
            />
            <p className="text-xs text-gray-500 mt-1">Formatos: PDF, DOC, DOCX, XLS, XLSX, PPT, JPG, PNG (máx 50MB)</p>
          </div>
          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 rounded-lg transition"
          >
            {uploading ? 'Subiendo...' : 'Subir Documento'}
          </button>
        </form>
      </div>

      {/* Documents List */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <h2 className="text-xl font-semibold mb-4">Mis Documentos</h2>
          {loading ? (
            <p className="text-gray-500">Cargando documentos...</p>
          ) : documents.length === 0 ? (
            <p className="text-gray-500">No hay documentos aún</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-4 py-2">Título</th>
                    <th className="text-left px-4 py-2">Archivo</th>
                    <th className="text-left px-4 py-2">Tamaño</th>
                    <th className="text-left px-4 py-2">Fecha</th>
                    <th className="text-right px-4 py-2">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">{doc.title}</td>
                      <td className="px-4 py-3 text-gray-600">{doc.file_name}</td>
                      <td className="px-4 py-3 text-gray-600">{(doc.file_size / 1024).toFixed(2)} KB</td>
                      <td className="px-4 py-3 text-gray-600">
                        {new Date(doc.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right flex gap-2 justify-end">
                        <button
                          onClick={() => handleDownload(doc.id)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Descargar"
                        >
                          <FiDownload />
                        </button>
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="text-red-600 hover:text-red-800"
                          title="Eliminar"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
