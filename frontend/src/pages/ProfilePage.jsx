import React, { useEffect, useState } from 'react';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateProfile, updatePassword, isLoading } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    department: '',
    position: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone: user.phone || '',
        department: user.department || '',
        position: user.position || ''
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(formData);
      toast.success('Perfil actualizado correctamente');
      setIsEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al actualizar perfil');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error('Las contraseñas nuevas no coinciden');
    }
    try {
      await updatePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Contraseña cambiada exitosamente');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al cambiar contraseña');
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 border-b pb-4">Configuración de Cuenta</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lado Izquierdo: Resumen / Avatar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 flex flex-col items-center">
            <div className="w-24 h-24 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-3xl font-bold mb-4 shadow-inner">
              {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
            </div>
            <h2 className="text-xl font-bold text-gray-800">{user?.first_name} {user?.last_name}</h2>
            <p className="text-gray-500 text-sm mb-4">{user?.email}</p>
            <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider">
              {user?.roles?.[0] || 'Usuario'}
            </span>
            
            <div className="w-full mt-6 pt-6 border-t border-gray-50 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Departamento</span>
                <span className="text-gray-700 font-medium">{user?.department || 'N/A'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Cargo</span>
                <span className="text-gray-700 font-medium">{user?.position || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Lado Derecho: Formularios */}
        <div className="lg:col-span-2 space-y-8">
          {/* Información Personal */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-bold text-gray-800">Información Personal</h3>
              {!isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="text-green-700 text-sm font-bold hover:text-green-800 flex items-center gap-1 transition"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
                  Editar
                </button>
              )}
            </div>
            
            <form onSubmit={handleProfileSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Nombre</label>
                  <input 
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-lg border transition ${isEditing ? 'border-green-200 focus:ring-2 focus:ring-green-500 outline-none' : 'bg-gray-50 border-transparent text-gray-600'}`}
                    value={formData.first_name}
                    onChange={e => setFormData({...formData, first_name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Apellido</label>
                  <input 
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-lg border transition ${isEditing ? 'border-green-200 focus:ring-2 focus:ring-green-500 outline-none' : 'bg-gray-50 border-transparent text-gray-600'}`}
                    value={formData.last_name}
                    onChange={e => setFormData({...formData, last_name: e.target.value})}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Teléfono</label>
                <input 
                  disabled={!isEditing}
                  className={`w-full px-4 py-2 rounded-lg border transition ${isEditing ? 'border-green-200 focus:ring-2 focus:ring-green-500 outline-none' : 'bg-gray-50 border-transparent text-gray-600'}`}
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  placeholder="+57 300..."
                />
              </div>

              {isEditing && (
                <div className="flex justify-end gap-3 mt-6">
                  <button 
                    type="button" 
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-lg transition"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="px-6 py-2 text-sm font-bold bg-green-700 text-white rounded-lg shadow-md hover:bg-green-800 transition disabled:bg-gray-300"
                  >
                    {isLoading ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Cambio de Contraseña */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50 bg-gray-50/50">
              <h3 className="font-bold text-gray-800">Seguridad</h3>
            </div>
            
            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Contraseña Actual</label>
                <input 
                  type="password"
                  required
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none transition"
                  value={passwordData.currentPassword}
                  onChange={e => setPasswordData({...passwordData, currentPassword: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Nueva Contraseña</label>
                  <input 
                    type="password"
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none transition"
                    value={passwordData.newPassword}
                    onChange={e => setPasswordData({...passwordData, newPassword: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Confirmar Nueva Contraseña</label>
                  <input 
                    type="password"
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none transition"
                    value={passwordData.confirmPassword}
                    onChange={e => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="px-6 py-2 text-sm font-bold bg-gray-800 text-white rounded-lg shadow-md hover:bg-black transition disabled:bg-gray-300"
                >
                  Cambiar Contraseña
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
