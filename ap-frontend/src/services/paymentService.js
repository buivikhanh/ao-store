import api from './api';

export const paymentService = {
  // Get available shipping methods
  getShippingMethods: async () => {
    const response = await api.get('/shipping/methods');
    return response.data;
  },

  // Get shipping estimate
  getShippingEstimate: async ({ method = 'standard', subtotal = 0 } = {}) => {
    const response = await api.get('/shipping/estimate', { params: { method, subtotal } });
    return response.data;
  },

  // Record a payment for an order ({ orderId, method }) or a repair ({ repairId, method })
  processPayment: async (data) => {
    const response = await api.post('/payments/process', data);
    return response.data;
  },

  // Validate promo code against the current subtotal
  validatePromoCode: async (code, subtotal = 0) => {
    const response = await api.post('/promo/validate', { code, subtotal });
    return response.data;
  },
};

export default paymentService;
