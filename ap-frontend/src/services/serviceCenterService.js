import api from './api';

export const serviceCenterService = {
  // Get all service centers with filters
  getAll: async (params = {}) => {
    const response = await api.get('/service-centers', { params });
    return response.data;
  },

  // Get service center by ID
  getById: async (id) => {
    const response = await api.get(`/service-centers/${id}`);
    return response.data;
  },

  // Find nearby service centers
  getNearby: async (latitude, longitude, radius = 5) => {
    const response = await api.get('/service-centers/near', {
      params: { latitude, longitude, radius },
    });
    return response.data;
  },

  // Get service center reviews
  getReviews: async (centerId) => {
    const response = await api.get(`/service-centers/${centerId}/reviews`);
    return response.data;
  },

  // Post review for service center
  postReview: async (centerId, reviewData) => {
    const response = await api.post(`/service-centers/${centerId}/review`, reviewData);
    return response.data;
  },

  // Create service center (admin only)
  create: async (data) => {
    const response = await api.post('/service-centers', data);
    return response.data;
  },

  // Update service center (admin only)
  update: async (id, data) => {
    const response = await api.put(`/service-centers/${id}`, data);
    return response.data;
  },

  // Delete service center (admin only)
  delete: async (id) => {
    const response = await api.delete(`/service-centers/${id}`);
    return response.data;
  },
};

export default serviceCenterService;
