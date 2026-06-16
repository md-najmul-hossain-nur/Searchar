import { apiClient } from './client';
import type { ApiResponse } from '@t/api.types';
import type { UserProfile } from '@t/user.types';

export const profileApi = {
  get: async (): Promise<UserProfile> => {
    const { data } = await apiClient.get<ApiResponse<UserProfile>>('/mobile_profile.php');
    if (!data.success || !data.data) throw new Error(data.error ?? 'Failed to load profile');
    return data.data;
  },

  update: async (fields: Partial<UserProfile>): Promise<void> => {
    const { data } = await apiClient.post<ApiResponse>('/mobile_profile.php', fields);
    if (!data.success) throw new Error(data.error ?? 'Update failed');
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    const { data } = await apiClient.post<ApiResponse>('/mobile_change_password.php', {
      current_password: currentPassword,
      new_password: newPassword,
    });
    if (!data.success) throw new Error(data.error ?? 'Password change failed');
  },

  uploadPhoto: async (uri: string, fieldName: 'profile_photo' | 'cover_photo'): Promise<string> => {
    const form = new FormData();
    const filename = uri.split('/').pop() ?? 'photo.jpg';
    const ext = filename.split('.').pop() ?? 'jpg';
    form.append(fieldName, { uri, name: filename, type: `image/${ext}` } as unknown as Blob);

    const { data } = await apiClient.post<ApiResponse<{ url: string }>>('/mobile_profile.php?action=upload_photo', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (!data.success || !data.data) throw new Error(data.error ?? 'Photo upload failed');
    return data.data.url;
  },
};
