// src/store/authStore.js
import { create } from 'zustand';
import apiClient from '../config/api';

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('authToken') || null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      const { token, user } = response.data;
      
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      set({ token, user, isLoading: false });
      return user;
    } catch (error) {
      const message = error.response?.data?.message || 'Error en login';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  register: async (userData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post('/auth/register', userData);
      set({ isLoading: false });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Error en registro';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Error en logout:', error);
    } finally {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      set({ token: null, user: null });
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await apiClient.get('/auth/me');
      set({ user: response.data });
      return response.data;
    } catch (error) {
      console.error('Error obteniendo usuario:', error);
    }
  },

  updateProfile: async (profileData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.put('/users/profile', profileData);
      const updatedUser = { ...JSON.parse(localStorage.getItem('user')), ...response.data.user };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      set({ user: updatedUser, isLoading: false });
      return updatedUser;
    } catch (error) {
      const message = error.response?.data?.message || 'Error al actualizar perfil';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  updatePassword: async (passwordData) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.put('/users/profile/password', passwordData);
      set({ isLoading: false });
    } catch (error) {
      const message = error.response?.data?.message || 'Error al cambiar contraseña';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
