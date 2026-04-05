import apiClient from '../config/api';

const reportService = {
  getDashboardStats: () => apiClient.get('/reports/dashboard-stats').then(r => r.data),
  getUsersByRole: () => apiClient.get('/reports/users-by-role').then(r => r.data),
  getTopDocuments: (limit = 10) => apiClient.get('/reports/top-documents', { params: { limit } }).then(r => r.data),
  getUserActivity: () => apiClient.get('/reports/user-activity').then(r => r.data),
  getContentsReport: () => apiClient.get('/reports/contents').then(r => r.data),
  getAuditLog: (page = 1, limit = 20) => apiClient.get('/reports/audit-log', { params: { page, limit } }).then(r => r.data),
  getStorageReport: () => apiClient.get('/reports/storage').then(r => r.data),
};

export default reportService;
