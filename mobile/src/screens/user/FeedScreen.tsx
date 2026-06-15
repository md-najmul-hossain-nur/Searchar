import React, { useCallback, useState } from 'react';
import { View, FlatList, StyleSheet, Text, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { postsApi } from '@api/posts.api';
import { PostCard } from '@components/feed/PostCard';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import type { Post } from '@t/user.types';

export function FeedScreen() {
  const [page, setPage]         = useState(1);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [hasMore, setHasMore]   = useState(true);

  const { isLoading, refetch, isFetching } = useQuery({
    queryKey: ['feed', page],
    queryFn: async () => {
      const res = await postsApi.getFeed({ page, limit: 10 });
      if (page === 1) {
        setAllPosts(res.data);
      } else {
        setAllPosts((prev) => [...prev, ...res.data]);
      }
      setHasMore(page < res.pagination.pages);
      return res;
    },
  });

  const onRefresh = useCallback(async () => {
    setPage(1);
    setHasMore(true);
    await refetch();
  }, [refetch]);

  const loadMore = () => {
    if (!isFetching && hasMore) setPage((p) => p + 1);
  };

  if (isLoading && page === 1) return <LoadingSpinner fullScreen message="Loading feed..." />;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.titleBar}>
        <Text style={styles.title}>Community Feed</Text>
      </View>
      <FlatList
        data={allPosts}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <PostCard post={item} />}
        refreshControl={<RefreshControl refreshing={isFetching && page === 1} onRefresh={onRefresh} tintColor={Colors.primary} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListFooterComponent={isFetching && page > 1 ? <LoadingSpinner /> : null}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No posts yet</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 24, paddingTop: 8 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: Colors.background },
  titleBar:  { backgroundColor: Colors.surface, padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title:     { fontSize: 20, fontWeight: '800', color: Colors.text },
  empty:     { alignItems: 'center', padding: 48 },
  emptyText: { color: Colors.textSecondary, fontSize: 15 },
});
