import apiClient from '../config/api';

const userService = {
  getUsers: (params) => apiClient.get('/users', { params }).then(r => r.data),
  getUser: (id) => apiClient.get(`/users/${id}`).then(r => r.data),
  createUser: (data) => apiClient.post('/users', data).then(r => r.data),
  updateUser: (id, data) => apiClient.put(`/users/${id}`, data).then(r => r.data),
  deleteUser: (id) => apiClient.delete(`/users/${id}`).then(r => r.data),
  changePassword: (id, data) => apiClient.post(`/users/${id}/change-password`, data).then(r => r.data),
};

export default userService;
