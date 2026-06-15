import { apiClient } from './client';
import type { ApiResponse } from '@t/api.types';
import type { MissingPerson } from '@t/user.types';

interface ReportPayload {
  full_name: string;
  gender?: string;
  age?: number;
  last_seen_location: string;
  last_seen_date?: string;
  physical_description?: string;
  reporter_name?: string;
  reporter_phone?: string;
  photoUri?: string;
}

export const missingApi = {
  list: async (page = 1, status = 'active'): Promise<MissingPerson[]> => {
    const { data } = await apiClient.get<ApiResponse<MissingPerson[]>>('/mobile_missing.php', {
      params: { page, status },
    });
    if (!data.success) throw new Error(data.error ?? 'Failed to load missing persons');
    return data.data ?? [];
  },

  myReports: async (): Promise<MissingPerson[]> => {
    const { data } = await apiClient.get<ApiResponse<MissingPerson[]>>('/mobile_missing.php', {
      params: { action: 'my' },
    });
    if (!data.success) throw new Error(data.error ?? 'Failed to load reports');
    return data.data ?? [];
  },

  submit: async (payload: ReportPayload): Promise<number> => {
    const form = new FormData();
    Object.entries(payload).forEach(([k, v]) => {
      if (k !== 'photoUri' && v !== undefined) form.append(k, String(v));
    });
    if (payload.photoUri) {
      const filename = payload.photoUri.split('/').pop() ?? 'photo.jpg';
      const ext = filename.split('.').pop() ?? 'jpg';
      form.append('photo', { uri: payload.photoUri, name: filename, type: `image/${ext}` } as unknown as Blob);
    }
    const { data } = await apiClient.post<ApiResponse<{ report_id: number }>>('/mobile_missing.php', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (!data.success) throw new Error(data.error ?? 'Submit failed');
    return data.data?.report_id ?? 0;
  },
};
