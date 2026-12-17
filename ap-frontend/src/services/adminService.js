import api from './api';

export const adminService = {
  // Dashboard metrics scoped to the caller's role. range: week | month | year
  getDashboard: async (range = 'month') => {
    const response = await api.get('/admin/dashboard', { params: { range } });
    return response.data;
  },

  listUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  createUser: async (data) => {
    const response = await api.post('/admin/users', data);
    return response.data;
  },

  updateUser: async (id, data) => {
    const response = await api.put(`/admin/users/${id}`, data);
    return response.data;
  },

  deactivateUser: async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },
};

export default adminService;
