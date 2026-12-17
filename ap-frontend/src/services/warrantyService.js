import api from './api';

export const warrantyService = {
  // Get all warranties
  getAll: async (params = {}) => {
    const response = await api.get('/warranties', { params });
    return response.data;
  },

  // Get warranty by ID
  getById: async (id) => {
    const response = await api.get(`/warranties/${id}`);
    return response.data;
  },

  // Create warranty
  create: async (data) => {
    const response = await api.post('/warranties', data);
    return response.data;
  },

  // Update warranty
  update: async (id, data) => {
    const response = await api.put(`/warranties/${id}`, data);
    return response.data;
  },

  // Delete warranty
  delete: async (id) => {
    const response = await api.delete(`/warranties/${id}`);
    return response.data;
  },

  // Get warranty claims
  getClaims: async () => {
    const response = await api.get('/warranties/claims');
    return response.data;
  },

  // File warranty claim
  fileClaim: async (id, data) => {
    const response = await api.post(`/warranties/${id}/claim`, data);
    return response.data;
  },
};

export default warrantyService;
