import api from './api';

export const cartService = {
  // Get cart
  getCart: async () => {
    const response = await api.get('/cart');
    return response.data;
  },

  // Add to cart
  addItem: async (data) => {
    const response = await api.post('/cart', data);
    return response.data;
  },

  // Update cart item
  updateItem: async (itemId, data) => {
    const response = await api.put(`/cart/${itemId}`, data);
    return response.data;
  },

  // Remove from cart
  removeItem: async (itemId) => {
    const response = await api.delete(`/cart/${itemId}`);
    return response.data;
  },

  // Clear cart
  clearCart: async () => {
    const response = await api.delete('/cart');
    return response.data;
  },

  // Validate cart items
  validateCart: async (data) => {
    const response = await api.post('/cart/validate', data);
    return response.data;
  },
};

export default cartService;
