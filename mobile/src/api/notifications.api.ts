import { apiClient } from './client';
import type { ApiResponse } from '@t/api.types';
import type { Notification } from '@t/user.types';

export const notificationsApi = {
  list: async (page = 1): Promise<Notification[]> => {
    const { data } = await apiClient.get<ApiResponse<Notification[]>>('/mobile_notifications.php', {
      params: { page },
    });
    if (!data.success) throw new Error(data.error ?? 'Failed to load notifications');
    return data.data ?? [];
  },

  unreadCount: async (): Promise<number> => {
    const { data } = await apiClient.get<{ success: boolean; count: number }>(
      '/mobile_notifications.php',
      { params: { action: 'unread_count' } },
    );
    return data.count ?? 0;
  },

  markRead: async (notificationId: number): Promise<void> => {
    await apiClient.post('/mobile_notifications.php?action=mark_read', { notification_id: notificationId });
  },

  markAllRead: async (): Promise<void> => {
    await apiClient.post('/mobile_notifications.php?action=mark_all_read');
  },
};
