import apiClient from '../config/api';

const projectService = {
  getProjects: (params) => apiClient.get('/projects', { params }).then(r => r.data),
  getProject: (id) => apiClient.get(`/projects/${id}`).then(r => r.data),
  createProject: (data) => apiClient.post('/projects', data).then(r => r.data),
  updateProject: (id, data) => apiClient.put(`/projects/${id}`, data).then(r => r.data),
  deleteProject: (id) => apiClient.delete(`/projects/${id}`).then(r => r.data),
};

export default projectService;
