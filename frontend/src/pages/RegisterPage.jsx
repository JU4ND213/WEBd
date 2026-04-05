import React, { useState } from 'react';
import useAuthStore from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ email: '', password: '', first_name: '', last_name: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Registro exitoso. Por favor inicia sesión.');
      navigate('/login');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors && Array.isArray(data.errors)) {
        // Show field-specific errors from express-validator
        data.errors.forEach(e => {
          const msg = typeof e === 'string' ? e : e.msg || 'Error de validación';
          toast.error(msg);
        });
      } else {
        toast.error(data?.message || 'Error en registro');
      }
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-8 shadow-md w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Registro</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="first_name" placeholder="Nombre" value={form.first_name} onChange={handleChange} required />
          <input name="last_name" placeholder="Apellido" value={form.last_name} onChange={handleChange} required />
          <input name="email" type="email" placeholder="Correo" value={form.email} onChange={handleChange} required />
          <input name="password" type="password" placeholder="Contraseña" value={form.password} onChange={handleChange} required />
          <div className="flex space-x-3">
            <button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Registrando...' : 'Registrarse'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
