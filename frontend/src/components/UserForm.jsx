import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import userService from '../services/userService';

export default function UserForm({ mode = 'create' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', first_name: '', last_name: '', department: '', position: '', password: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === 'edit' && id) {
      (async () => {
        try {
          const data = await userService.getUser(id);
          setForm({
            email: data.email || '',
            first_name: data.first_name || '',
            last_name: data.last_name || '',
            department: data.department || '',
            position: data.position || '',
            password: ''
          });
        } catch (err) { console.error(err); }
      })();
    }
  }, [id, mode]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'create') {
        await userService.createUser(form);
      } else {
        await userService.updateUser(id, form);
      }
      navigate('/users');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error');
    } finally { setLoading(false); }
  };

  return (
    <div className="page-container">
      <h1 className="text-2xl font-bold mb-4">{mode === 'create' ? 'Crear Usuario' : 'Editar Usuario'}</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded p-6 shadow">
        <div className="form-group">
          <label className="form-label">Email</label>
          <input name="email" value={form.email} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label className="form-label">Nombre</label>
          <input name="first_name" value={form.first_name} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label className="form-label">Apellido</label>
          <input name="last_name" value={form.last_name} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label className="form-label">Departamento</label>
          <input name="department" value={form.department} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label className="form-label">Posición</label>
          <input name="position" value={form.position} onChange={handleChange} />
        </div>
        {mode === 'create' && (
          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} required />
          </div>
        )}
        <div className="flex space-x-3">
          <button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Guardando...' : 'Guardar'}</button>
          <button type="button" className="btn-secondary" onClick={() => navigate('/users')}>Cancelar</button>
        </div>
      </form>
    </div>
  );
}
