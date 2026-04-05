import apiClient from '../config/api';

const contentService = {
  getContents: (params) => apiClient.get('/contents', { params }).then(r => r.data.data || []),
  getContent: (id) => apiClient.get(`/contents/${id}`).then(r => r.data),
  createContent: (data) => apiClient.post('/contents', data).then(r => r.data),
  updateContent: (id, data) => apiClient.put(`/contents/${id}`, data).then(r => r.data),
  deleteContent: (id) => apiClient.delete(`/contents/${id}`).then(r => r.data),
  publishContent: (id) => apiClient.post(`/contents/${id}/publish`).then(r => r.data),
};

export default contentService;
