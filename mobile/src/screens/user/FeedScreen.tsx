import React, { useCallback, useState } from 'react';
import { View, FlatList, StyleSheet, Text, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { postsApi } from '@api/posts.api';
import { PostCard } from '@components/feed/PostCard';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import { Routes } from '@constants/routes';
import type { Post } from '@t/user.types';

export function FeedScreen() {
  const navigation              = useNavigation<any>();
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
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate(Routes.CreatePost)}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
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
  titleBar:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.surface, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title:     { fontSize: 20, fontWeight: '800', color: Colors.text },
  addBtn:    { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  empty:     { alignItems: 'center', padding: 48 },
  emptyText: { color: Colors.textSecondary, fontSize: 15 },
});
