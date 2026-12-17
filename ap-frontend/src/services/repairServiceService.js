import api from './api';

export const repairServiceService = {
  // Get available repair services
  getAll: async (params = {}) => {
    const response = await api.get('/repair-services', { params });
    return response.data;
  },

  // Get repair service by ID
  getById: async (id) => {
    const response = await api.get(`/repair-services/${id}`);
    return response.data;
  },

  // Hire repair service for a repair request
  hire: async (repairId, serviceData) => {
    const response = await api.post(`/repairs/${repairId}/hire-service`, serviceData);
    return response.data;
  },

  // Get status of hired service
  getStatus: async (repairId) => {
    const response = await api.get(`/repairs/${repairId}/service-status`);
    return response.data;
  },

  // Update service status (admin/technician)
  updateStatus: async (repairId, statusData) => {
    const response = await api.put(`/repairs/${repairId}/service-status`, statusData);
    return response.data;
  },

  // Cancel hired service
  cancel: async (repairId) => {
    const response = await api.post(`/repairs/${repairId}/cancel-service`);
    return response.data;
  },
};

export default repairServiceService;
