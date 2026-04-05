import apiClient from '../config/api';

const clientService = {
  getClients: (params) => apiClient.get('/clients', { params }).then(r => r.data),
  getClient: (id) => apiClient.get(`/clients/${id}`).then(r => r.data),
  createClient: (data) => apiClient.post('/clients', data).then(r => r.data),
  updateClient: (id, data) => apiClient.put(`/clients/${id}`, data).then(r => r.data),
  deleteClient: (id) => apiClient.delete(`/clients/${id}`).then(r => r.data),
};

export default clientService;
