import api from './api';

export const orderService = {
  // Get all orders
  getAll: async (params = {}) => {
    const response = await api.get('/orders', { params });
    return response.data;
  },

  // Get order by ID
  getById: async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  // Create order
  create: async (data) => {
    const response = await api.post('/orders', data);
    return response.data;
  },

  // Update order
  update: async (id, data) => {
    const response = await api.put(`/orders/${id}`, data);
    return response.data;
  },

  // Cancel order
  cancel: async (id) => {
    const response = await api.delete(`/orders/${id}`);
    return response.data;
  },

  // Track order
  track: async (id) => {
    const response = await api.get(`/orders/${id}/tracking`);
    return response.data;
  },

  // Reorder
  reorder: async (id) => {
    const response = await api.post(`/orders/${id}/reorder`);
    return response.data;
  },

  // Download invoice (printable HTML)
  downloadInvoice: async (id) => {
    const response = await api.get(`/orders/${id}/invoice`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

export default orderService;
