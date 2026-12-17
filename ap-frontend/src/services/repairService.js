import api from './api';

export const repairService = {
  // Get all repairs
  getAll: async (params = {}) => {
    const response = await api.get('/repairs', { params });
    return response.data;
  },

  // Get repair by ID
  getById: async (id) => {
    const response = await api.get(`/repairs/${id}`);
    return response.data;
  },

  // Create repair
  create: async (data) => {
    const response = await api.post('/repairs', data);
    return response.data;
  },

  // Update repair
  update: async (id, data) => {
    const response = await api.put(`/repairs/${id}`, data);
    return response.data;
  },

  // Cancel repair
  cancel: async (id) => {
    const response = await api.delete(`/repairs/${id}`);
    return response.data;
  },

  // Get repair timeline
  getTimeline: async (id) => {
    const response = await api.get(`/repairs/${id}/timeline`);
    return response.data;
  },

  // Update repair status (admin)
  updateStatus: async (id, data) => {
    const response = await api.put(`/repairs/${id}/status`, data);
    return response.data;
  },

  // Update repair cost (admin)
  updateCost: async (id, data) => {
    const response = await api.put(`/repairs/${id}/cost`, data);
    return response.data;
  },

  // Process payment
  processPayment: async (id, data) => {
    const response = await api.put(`/repairs/${id}/payment`, data);
    return response.data;
  },

  // Rate repair service
  rate: async (id, data) => {
    const response = await api.put(`/repairs/${id}/rate`, data);
    return response.data;
  },

  // Products the customer bought that can be repaired
  getEligibleItems: async () => {
    const response = await api.get('/repairs/eligible-items');
    return response.data;
  },

  // Staff/admin: share with a service center (requires privacyConsent: true)
  assignServiceCenter: async (id, data) => {
    const response = await api.put(`/repairs/${id}/assign`, data);
    return response.data;
  },

  // Admin: assign a technician
  assignTechnician: async (id, technicianId) => {
    const response = await api.put(`/repairs/${id}/technician`, { technicianId });
    return response.data;
  },

  // Admin/technician: add a timeline entry
  addTimeline: async (id, data) => {
    const response = await api.post(`/repairs/${id}/timeline`, data);
    return response.data;
  },
};

export default repairService;
