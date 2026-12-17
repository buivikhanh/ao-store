import api from './api';

export const productService = {
  // Get all products
  getAll: async (params = {}) => {
    const response = await api.get('/products', { params });
    return response.data;
  },

  // Get product by ID
  getById: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  // Create product (admin only)
  create: async (data) => {
    const response = await api.post('/products', data);
    return response.data;
  },

  // Update product (admin only)
  update: async (id, data) => {
    const response = await api.put(`/products/${id}`, data);
    return response.data;
  },

  // Delete product (admin only)
  delete: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },

  // Get categories
  getCategories: async () => {
    const response = await api.get('/categories');
    return response.data;
  },

  // Get brands
  getBrands: async () => {
    const response = await api.get('/brands');
    return response.data;
  },

  // Get product reviews
  getReviews: async (id, params = {}) => {
    const response = await api.get(`/products/${id}/reviews`, { params });
    return response.data;
  },

  // Rate a product
  addReview: async (id, data) => {
    const response = await api.post(`/products/${id}/reviews`, data);
    return response.data;
  },

  // Get related products
  getRelated: async (id) => {
    const response = await api.get(`/products/${id}/related`);
    return response.data;
  },
};

export default productService;
