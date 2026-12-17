import api from './api';

// kind is the API path segment: 'categories' or 'brands'
export const catalogService = {
  // Admins can pass { status: 'all' | 'inactive' } to include hidden entries
  list: async (kind, params = {}) => {
    const response = await api.get(`/${kind}`, { params });
    return response.data;
  },

  create: async (kind, data) => {
    const response = await api.post(`/${kind}`, data);
    return response.data;
  },

  update: async (kind, id, data) => {
    const response = await api.put(`/${kind}/${id}`, data);
    return response.data;
  },

  // Soft delete: refused while visible products still use the entry
  remove: async (kind, id) => {
    const response = await api.delete(`/${kind}/${id}`);
    return response.data;
  },
};

export default catalogService;
