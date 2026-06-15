import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '@constants/config';
import { authApi } from '@api/auth.api';
import type { AuthUser, LoginPayload, RegisterPayload } from '@t/auth.types';

interface AuthStore {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  initialize: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (partial: Partial<AuthUser>) => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: async () => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
      const userRaw = await SecureStore.getItemAsync(USER_STORAGE_KEY);
      if (token && userRaw) {
        const user: AuthUser = JSON.parse(userRaw);
        set({ token, user, isAuthenticated: true });
      }
    } catch {
      // corrupt data — clear
      await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY).catch(() => null);
      await SecureStore.deleteItemAsync(USER_STORAGE_KEY).catch(() => null);
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (payload) => {
    const res = await authApi.login(payload);
    await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, res.token);
    await SecureStore.setItemAsync(USER_STORAGE_KEY, JSON.stringify(res.user));
    set({ token: res.token, user: res.user, isAuthenticated: true });
  },

  register: async (payload) => {
    const res = await authApi.register(payload);
    await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, res.token);
    await SecureStore.setItemAsync(USER_STORAGE_KEY, JSON.stringify(res.user));
    set({ token: res.token, user: res.user, isAuthenticated: true });
  },

  logout: async () => {
    try { await authApi.logout(); } catch { /* ignore network errors on logout */ }
    await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY).catch(() => null);
    await SecureStore.deleteItemAsync(USER_STORAGE_KEY).catch(() => null);
    set({ token: null, user: null, isAuthenticated: false });
  },

  updateUser: (partial) => {
    const updated = { ...get().user!, ...partial };
    set({ user: updated });
    SecureStore.setItemAsync(USER_STORAGE_KEY, JSON.stringify(updated)).catch(() => null);
  },
}));
