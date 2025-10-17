import { defineStore } from 'pinia';
import axios from 'axios';

export const usePaymentStore = defineStore('payment', {
  state: () => ({
    payments: [],
    currentPayment: null,
    isLoading: false,
    error: null
  }),

  getters: {
    getPaymentById: (state) => (id) => {
      return state.payments.find(payment => payment.id === id);
    },
    
    getPaymentsByDevice: (state) => (deviceId) => {
      return state.payments.filter(payment => payment.deviceId === deviceId);
    }
  },

  actions: {
    async fetchPayments(deviceId = null) {
      this.isLoading = true;
      this.error = null;
      
      try {
        const url = deviceId ? `/api/payments/device/${deviceId}` : '/api/payments';
        const response = await axios.get(url);
        this.payments = response.data.payments || response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Error al cargar los pagos';
        console.error('Error fetching payments:', error);
      } finally {
        this.isLoading = false;
      }
    },

    async createPayment(paymentData) {
      this.isLoading = true;
      this.error = null;
      
      try {
        const response = await axios.post('/api/payments/create', paymentData);
        this.currentPayment = response.data;
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Error al crear el pago';
        console.error('Error creating payment:', error);
        throw error;
      } finally {
        this.isLoading = false;
      }
    },

    async getPaymentStatus(paymentId) {
      this.isLoading = true;
      this.error = null;
      
      try {
        const response = await axios.get(`/api/payments/status/${paymentId}`);
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Error al obtener el estado del pago';
        console.error('Error fetching payment status:', error);
        throw error;
      } finally {
        this.isLoading = false;
      }
    },

    async processWebhook(webhookData) {
      try {
        const response = await axios.post('/api/payments/webhook', webhookData);
        return response.data;
      } catch (error) {
        console.error('Error processing webhook:', error);
        throw error;
      }
    },

    clearError() {
      this.error = null;
    },

    clearCurrentPayment() {
      this.currentPayment = null;
    }
  }
});
