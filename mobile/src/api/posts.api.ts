import { apiClient } from './client';
import type { ApiResponse } from '@t/api.types';
import type { Post, PostComment } from '@t/user.types';

interface FeedParams {
  page?: number;
  limit?: number;
  category?: string;
  my_posts?: string;
}

interface FeedResponse {
  data: Post[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

interface InteractionResponse {
  likes_count: number;
  liked_by_me: boolean;
  comments: PostComment[];
}

export const postsApi = {
  getFeed: async (params: FeedParams = {}): Promise<FeedResponse> => {
    const { data } = await apiClient.get<ApiResponse<Post[]>>('/mobile_feed.php', { params });
    if (!data.success) throw new Error(data.error ?? 'Failed to load feed');
    return { data: data.data ?? [], pagination: data.pagination! };
  },

  getMyPosts: async (page = 1): Promise<FeedResponse> => {
    const { data } = await apiClient.get<ApiResponse<Post[]>>('/mobile_feed.php', { params: { my_posts: '1', page, limit: 15 } });
    if (!data.success) throw new Error(data.error ?? 'Failed to load posts');
    return { data: data.data ?? [], pagination: data.pagination! };
  },

  getInteractions: async (postId: number): Promise<InteractionResponse> => {
    const { data } = await apiClient.get('/mobile_post_interactions.php', { params: { post_id: postId } });
    if (!data.success) throw new Error(data.error ?? 'Failed to load interactions');
    return { likes_count: data.likes_count, liked_by_me: data.liked_by_me, comments: data.comments ?? [] };
  },

  toggleLike: async (postId: number): Promise<{ liked_by_me: boolean; likes_count: number }> => {
    const { data } = await apiClient.post('/mobile_post_interactions.php', { action: 'toggle_like', post_id: postId });
    if (!data.success) throw new Error(data.error ?? 'Failed to like');
    return { liked_by_me: data.liked_by_me, likes_count: data.likes_count };
  },

  addComment: async (postId: number, text: string): Promise<{ comment: PostComment; comments_count: number }> => {
    const { data } = await apiClient.post('/mobile_post_interactions.php', { action: 'add_comment', post_id: postId, comment_text: text });
    if (!data.success) throw new Error(data.error ?? 'Failed to comment');
    return { comment: data.comment, comments_count: data.comments_count };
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
    const { data } = await apiClient.post<ApiResponse<{ post_id: number }>>('/mobile_save_post.php', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (!data.success) throw new Error(data.error ?? 'Failed to submit post');
    return data.data?.post_id ?? 0;
  },
};
