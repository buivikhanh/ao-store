import api from './api';

export const userService = {
  // Get user profile
  getProfile: async () => {
    const response = await api.get('/user/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (data) => {
    const response = await api.put('/user/profile', data);
    return response.data;
  },

  // Get addresses
  getAddresses: async () => {
    const response = await api.get('/user/addresses');
    return response.data;
  },

  // Add address
  addAddress: async (data) => {
    const response = await api.post('/user/addresses', data);
    return response.data;
  },

  // Update address
  updateAddress: async (id, data) => {
    const response = await api.put(`/user/addresses/${id}`, data);
    return response.data;
  },

  // Delete address
  deleteAddress: async (id) => {
    const response = await api.delete(`/user/addresses/${id}`);
    return response.data;
  },

  // Get payment methods
  getPaymentMethods: async () => {
    const response = await api.get('/user/payment-methods');
    return response.data;
  },

  // Add payment method
  addPaymentMethod: async (data) => {
    const response = await api.post('/user/payment-methods', data);
    return response.data;
  },

  // Delete payment method
  deletePaymentMethod: async (id) => {
    const response = await api.delete(`/user/payment-methods/${id}`);
    return response.data;
  },

  // Change password
  changePassword: async (data) => {
    const response = await api.put('/user/change-password', data);
    return response.data;
  },

  // Get active sessions
  getSessions: async () => {
    const response = await api.get('/user/sessions');
    return response.data;
  },

  // Logout session
  logoutSession: async (sessionId) => {
    const response = await api.delete(`/user/sessions/${sessionId}`);
    return response.data;
  },
};

export default userService;
