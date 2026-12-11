import axios from 'axios';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// On web, connect to localhost. On mobile, use your WiFi IPv4 from ipconfig.
const MY_IP = '192.168.1.8'; // ← your WiFi IPv4 from ipconfig
const BASE_URL = Platform.OS === 'web'
  ? 'http://localhost:5000/api'
  : `http://${MY_IP}:5000/api`;

// expo-secure-store is not available on web — use localStorage as fallback
const getToken = async () => {
  if (Platform.OS === 'web') return localStorage.getItem('userToken');
  return SecureStore.getItemAsync('userToken');
};

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (error) => Promise.reject(error));

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      error.message = `Cannot connect to server.\n\nCheck:\n1. Backend is running (npm run dev)\n2. IP is correct in api.js: ${MY_IP}\n3. Phone and PC on same WiFi`;
    } else {
      error.message = error.response?.data?.message || 'Something went wrong';
    }
    return Promise.reject(error);
  }
);

export const loginAPI = (data) => api.post('/auth/login', data);
export const registerAPI = (data) => api.post('/auth/register', data);
export const getProfileAPI = () => api.get('/auth/profile');
export const updateProfileAPI = (data) => api.put('/auth/profile', data);

export const getCategoriesAPI = () => api.get('/categories');

export const getProductsAPI = (params) => api.get('/products', { params });
export const getProductByIdAPI = (id) => api.get(`/products/${id}`);
export const getProductsByCategoryAPI = (id) => api.get(`/products/category/${id}`);
export const createProductAPI = (data) => api.post('/products', data);
export const getMyProductsAPI = () => api.get('/products/vendor/mine');
export const addReviewAPI = (id, data) => api.post(`/products/${id}/reviews`, data);

export const createOrderAPI = (data) => api.post('/orders', data);
export const getMyOrdersAPI = () => api.get('/orders/myorders');
export const getOrderByIdAPI = (id) => api.get(`/orders/${id}`);
export const cancelOrderAPI = (id) => api.put(`/orders/${id}/cancel`);

export default api;
