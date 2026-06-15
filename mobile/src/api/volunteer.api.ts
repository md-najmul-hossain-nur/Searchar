import { apiClient } from './client';
import type { ApiResponse } from '@t/api.types';
import type { Mission } from '@t/user.types';

export const volunteerApi = {
  missions: async (): Promise<Mission[]> => {
    const { data } = await apiClient.get<ApiResponse<Mission[]>>('/mobile_volunteer.php', {
      params: { action: 'missions' },
    });
    if (!data.success) throw new Error(data.error ?? 'Failed to load missions');
    return data.data ?? [];
  },

  respond: async (missionId: number, response: 'accepted' | 'declined'): Promise<void> => {
    const { data } = await apiClient.post<ApiResponse>('/mobile_volunteer.php?action=respond', {
      mission_id: missionId,
      response,
    });
    if (!data.success) throw new Error(data.error ?? 'Failed to respond');
  },

  submitProof: async (missionId: number, fileUri: string): Promise<void> => {
    const form = new FormData();
    form.append('mission_id', String(missionId));
    const filename = fileUri.split('/').pop() ?? 'proof.jpg';
    const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg';
    const type = ['mp4','mov'].includes(ext) ? `video/${ext}` : `image/${ext}`;
    form.append('proof', { uri: fileUri, name: filename, type } as unknown as Blob);

    const { data } = await apiClient.post<ApiResponse>('/mobile_volunteer.php?action=submit_proof', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (!data.success) throw new Error(data.error ?? 'Upload failed');
  },

  achievements: async (): Promise<{ total: number; completed: number; pending: number }> => {
    const { data } = await apiClient.get<ApiResponse<{ total: number; completed: number; pending: number }>>(
      '/mobile_volunteer.php',
      { params: { action: 'achievements' } },
    );
    if (!data.success) throw new Error(data.error ?? 'Failed');
    return data.data ?? { total: 0, completed: 0, pending: 0 };
  },
};
