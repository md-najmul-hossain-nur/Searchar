import { apiClient } from './client';
import type { LoginPayload, LoginResponse, RegisterPayload } from '@t/auth.types';

export const authApi = {
  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    const { data } = await apiClient.post<LoginResponse>('/mobile_login.php', payload);
    if (!data.success) throw new Error((data as unknown as { error: string }).error);
    return data;
  },

  register: async (payload: RegisterPayload): Promise<LoginResponse> => {
    const { data } = await apiClient.post<LoginResponse>('/mobile_register.php', payload);
    if (!data.success) throw new Error((data as unknown as { error: string }).error);
    return data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/mobile_logout.php');
  },

  saveFcmToken: async (fcmToken: string): Promise<void> => {
    await apiClient.post('/mobile_save_fcm_token.php', { fcm_token: fcmToken });
  },
};
