import React, { useState, useEffect } from 'react';
import bscService from '../services/bscService';
import toast from 'react-hot-toast';
import { FiTarget, FiTrendingUp } from 'react-icons/fi';

export default function BscPage() {
  const [perspectives, setPerspectives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showValueModal, setShowValueModal] = useState(false);
  
  const [formData, setFormData] = useState({ name: '', description: '', perspective_id: '', unit: '', baseline: '', target: '' });
  const [valueData, setValueData] = useState({ indicator_id: '', current_value: '', notes: '' });

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      const data = await bscService.getPerspectives();
      setPerspectives(data);
      if (data.length > 0 && !activeTab) {
        setActiveTab(data[0].id);
      }
    } catch (error) {
      toast.error('Error al cargar BSC');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIndicator = async (e) => {
    e.preventDefault();
    try {
      await bscService.createIndicator(formData);
      toast.success('Indicador creado');
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error('Error al crear indicador');
    }
  };

  const handleRecordValue = async (e) => {
    e.preventDefault();
    try {
      await bscService.recordValue(valueData);
      toast.success('Valor registrado');
      setShowValueModal(false);
      fetchData();
    } catch (error) {
      toast.error('Error al registrar valor');
    }
  };

  const openValueModal = (ind) => {
    setValueData({ indicator_id: ind.id, current_value: '', notes: '' });
    setShowValueModal(true);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'verde': return 'bg-green-500';
      case 'amarillo': return 'bg-yellow-500';
      case 'rojo': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Balanced Scorecard (BSC)</h1>
            <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">
              Nuevo Indicador
            </button>
          </div>

          {loading ? (
            <div className="text-center py-10">Cargando tablero...</div>
          ) : (
            <>
              {/* Tabs Perspectivas */}
              <div className="flex border-b border-gray-200 mb-6">
                {perspectives.map(p => (
                  <button
                    key={p.id}
                    className={`px-6 py-3 font-medium text-sm transition-colors ${activeTab === p.id ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                    onClick={() => setActiveTab(p.id)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              {/* Contenido de la Perspectiva Activa */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {perspectives.find(p => p.id === activeTab)?.indicators?.length === 0 ? (
                  <p className="text-gray-500 col-span-full">No hay indicadores en esta perspectiva. Crea uno nuevo.</p>
                ) : (
                  perspectives.find(p => p.id === activeTab)?.indicators?.map(ind => (
                    <div key={ind.id} className="bg-white rounded-lg shadow-lg p-6 relative overflow-hidden border-t-4" style={{ borderColor: ind.status ? (ind.status==='verde'?'#22c55e':ind.status==='amarillo'?'#eab308':'#ef4444') : '#9ca3af' }}>
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-lg font-bold text-gray-800">{ind.name}</h3>
                        <div className={`w-4 h-4 rounded-full ${getStatusColor(ind.status)}`} title={`Estado: ${ind.status || 'No medido'}`}></div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4 h-10 overflow-hidden">{ind.description}</p>
                      
                      <div className="grid grid-cols-2 gap-4 mb-4 text-center">
                        <div className="bg-gray-50 p-2 rounded">
                          <p className="text-xs text-gray-500 uppercase">Línea Base</p>
                          <p className="font-semibold">{ind.baseline} {ind.unit}</p>
                        </div>
                        <div className="bg-gray-50 p-2 rounded">
                          <p className="text-xs text-gray-500 uppercase flex justify-center items-center"><FiTarget className="mr-1"/> Meta</p>
                          <p className="font-semibold text-blue-600">{ind.target} {ind.unit}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-xs text-gray-500 uppercase">Valor Actual</p>
                          <p className="text-2xl font-bold">{ind.current_value !== null ? ind.current_value : '--'}</p>
                          {ind.gap !== null && (
                            <p className={`text-sm flex items-center mt-1 ${ind.gap >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                              <FiTrendingUp className="mr-1" /> Brecha: {ind.gap > 0 ? '+' : ''}{ind.gap}
                            </p>
                          )}
                        </div>
                        <button 
                          onClick={() => openValueModal(ind)}
                          className="bg-gray-800 text-white px-3 py-1 rounded text-sm hover:bg-gray-700 transition"
                        >
                          Medir
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

      {/* Modal Crear Indicador */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Nuevo Indicador</h2>
            <form onSubmit={handleCreateIndicator}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Nombre</label>
                <input required className="shadow appearance-none border rounded w-full py-2 px-3" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Perspectiva</label>
                <select required className="shadow appearance-none border rounded w-full py-2 px-3" value={formData.perspective_id} onChange={e => setFormData({...formData, perspective_id: e.target.value})}>
                  <option value="">Seleccione...</option>
                  {perspectives.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Unidad (ej. %, $, Hrs)</label>
                <input required className="shadow appearance-none border rounded w-full py-2 px-3" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} />
              </div>
              <div className="flex space-x-4 mb-4">
                <div className="w-1/2">
                  <label className="block text-gray-700 text-sm font-bold mb-2">Línea Base</label>
                  <input type="number" step="0.01" required className="shadow appearance-none border rounded w-full py-2 px-3" value={formData.baseline} onChange={e => setFormData({...formData, baseline: e.target.value})} />
                </div>
                <div className="w-1/2">
                  <label className="block text-gray-700 text-sm font-bold mb-2">Meta</label>
                  <input type="number" step="0.01" required className="shadow appearance-none border rounded w-full py-2 px-3" value={formData.target} onChange={e => setFormData({...formData, target: e.target.value})} />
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

      {/* Modal Registrar Valor */}
      {showValueModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-sm">
            <h2 className="text-xl font-bold mb-4">Registrar Medición</h2>
            <form onSubmit={handleRecordValue}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Valor Actual</label>
                <input type="number" step="0.01" required className="shadow appearance-none border rounded w-full py-2 px-3 text-2xl text-center" value={valueData.current_value} onChange={e => setValueData({...valueData, current_value: e.target.value})} autoFocus />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">Notas / Análisis (Opcional)</label>
                <textarea className="shadow appearance-none border rounded w-full py-2 px-3" rows="3" value={valueData.notes} onChange={e => setValueData({...valueData, notes: e.target.value})}></textarea>
              </div>
              <div className="flex justify-end mt-6">
                <button type="button" onClick={() => setShowValueModal(false)} className="bg-gray-400 text-white px-4 py-2 rounded mr-2 hover:bg-gray-500">Cancelar</button>
                <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Registrar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
