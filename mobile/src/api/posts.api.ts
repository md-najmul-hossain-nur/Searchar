import { apiClient } from './client';
import type { ApiResponse } from '@t/api.types';
import type { Post } from '@t/user.types';

interface FeedParams {
  page?: number;
  limit?: number;
  category?: string;
}

interface FeedResponse {
  data: Post[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export const postsApi = {
  getFeed: async (params: FeedParams = {}): Promise<FeedResponse> => {
    const { data } = await apiClient.get<ApiResponse<Post[]>>('/mobile_feed.php', { params });
    if (!data.success) throw new Error(data.error ?? 'Failed to load feed');
    return { data: data.data ?? [], pagination: data.pagination! };
  },

  submitPost: async (text: string, category: string, mediaUri?: string, anonymous = false): Promise<number> => {
    const form = new FormData();
    form.append('text', text);
    form.append('category', category);
    form.append('share_anonymous', anonymous ? '1' : '0');
    if (mediaUri) {
      const filename = mediaUri.split('/').pop() ?? 'media.jpg';
      const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg';
      const type = ['mp4','mov','avi'].includes(ext) ? `video/${ext}` : `image/${ext}`;
      form.append('media', { uri: mediaUri, name: filename, type } as unknown as Blob);
    }
    const { data } = await apiClient.post<ApiResponse<{ post_id: number }>>('/save_post.php', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (!data.success) throw new Error(data.error ?? 'Failed to submit post');
    return data.data?.post_id ?? 0;
  },
};
