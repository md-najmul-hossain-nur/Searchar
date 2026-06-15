import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, REQUEST_TIMEOUT_MS, TOKEN_STORAGE_KEY } from '@constants/config';
import * as SecureStore from 'expo-secure-store';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Bearer token from SecureStore on every request
apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  try {
    const token = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {
    // SecureStore unavailable (web/emulator fallback)
  }
  return config;
});

// Global error normaliser
apiClient.interceptors.response.use(
  (res) => res,
  (err: AxiosError<{ success: false; error: string }>) => {
    const serverMsg = err.response?.data?.error;
    const message   = serverMsg ?? err.message ?? 'Network error';
    return Promise.reject(new Error(message));
  },
);
