import apiClient from '../config/api';

const bscService = {
  getPerspectives: () => apiClient.get('/bsc/perspectives').then(r => r.data),
  createIndicator: (data) => apiClient.post('/bsc/indicators', data).then(r => r.data),
  recordValue: (data) => apiClient.post('/bsc/indicators/value', data).then(r => r.data),
};

export default bscService;
