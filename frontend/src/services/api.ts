import axios from 'axios';
import { Item, PostItemFormData, PaymentInitResponse } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const itemsApi = {
  // Get all items
  getItems: async (): Promise<Item[]> => {
    const response = await api.get('/items');
    return response.data;
  },

  // Get single item
  getItem: async (id: string): Promise<Item> => {
    const response = await api.get(`/items/${id}`);
    return response.data;
  },

  // Add new item (after posting fee payment)
  addItem: async (itemData: FormData): Promise<Item> => {
    const response = await api.post('/items', itemData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export const paymentsApi = {
  // Initiate posting fee payment
  initiatePostingPayment: async (
    sellerEmail: string,
    itemData: Omit<PostItemFormData, 'image'>
  ): Promise<PaymentInitResponse> => {
    const response = await api.post('/payments/initiate-posting-payment', {
      sellerEmail,
      itemData,
    });
    return response.data;
  },

  // Initiate item purchase
  initiatePurchase: async (
    itemId: string,
    buyerEmail: string
  ): Promise<PaymentInitResponse> => {
    const response = await api.post(`/payments/initiate-purchase/${itemId}`, {
      buyerEmail,
    });
    return response.data;
  },

  // Verify payment
  verifyPayment: async (reference: string) => {
    const response = await api.get(`/payments/verify/${reference}`);
    return response.data;
  },

  // Get transactions (admin)
  getTransactions: async () => {
    const response = await api.get('/payments/transactions');
    return response.data;
  },
};

export default api;
