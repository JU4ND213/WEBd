import apiClient from '../config/api';

const documentService = {
  getDocuments: (params) => apiClient.get('/documents', { params }).then(r => r.data),
  getDocument: (id) => apiClient.get(`/documents/${id}`).then(r => r.data),
  uploadDocument: (fileData) => apiClient.post('/documents', fileData).then(r => r.data),
  updateDocument: (id, data) => apiClient.put(`/documents/${id}`, data).then(r => r.data),
  deleteDocument: (id) => apiClient.delete(`/documents/${id}`).then(r => r.data),
  downloadDocument: (id) => apiClient.get(`/documents/${id}/download`, { responseType: 'blob' }).then(r => {
    const url = window.URL.createObjectURL(new Blob([r.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `document-${id}.bin`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
  }),
  shareDocument: (id, payload) => apiClient.post(`/documents/${id}/share`, payload).then(r => r.data),
};

export default documentService;
