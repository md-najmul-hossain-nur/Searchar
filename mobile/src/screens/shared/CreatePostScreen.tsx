import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { postsApi } from '@api/posts.api';
import { useAuthStore } from '@store/auth.store';
import { Input } from '@components/ui/Input';
import { Button } from '@components/ui/Button';
import { Avatar } from '@components/ui/Avatar';
import { Colors } from '@constants/colors';
import Toast from 'react-native-toast-message';

const CATEGORIES = [
  { key: 'general',         label: 'General',          icon: 'chatbubble-outline'   as const, color: Colors.primary },
  { key: 'alert',           label: 'Alert',             icon: 'warning-outline'      as const, color: Colors.error   },
  { key: 'missing_person',  label: 'Missing Person',   icon: 'person-outline'       as const, color: Colors.warning  },
  { key: 'criminal_found',  label: 'Criminal Found',   icon: 'shield-outline'       as const, color: Colors.info    },
  { key: 'disaster',        label: 'Disaster',         icon: 'flame-outline'        as const, color: '#e65100'       },
  { key: 'mission',         label: 'Mission Update',   icon: 'flag-outline'         as const, color: Colors.success  },
];

export function CreatePostScreen() {
  const navigation  = useNavigation<any>();
  const queryClient = useQueryClient();
  const { user }    = useAuthStore();

  const [text, setText]         = useState('');
  const [category, setCategory] = useState('general');
  const [anonymous, setAnon]    = useState(false);
  const [mediaUri, setMediaUri] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () => {
      if (!text.trim()) throw new Error('Write something before posting');
      return postsApi.submitPost(text.trim(), category, mediaUri ?? undefined, anonymous);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      Toast.show({ type: 'success', text1: 'Post submitted for review', text2: 'It will appear after admin approval' });
      navigation.goBack();
    },
    onError: (e: Error) => Toast.show({ type: 'error', text1: e.message }),
  });

  async function pickMedia() {
    try {
      const { launchImageLibraryAsync, MediaTypeOptions } = await import('expo-image-picker');
      const result = await launchImageLibraryAsync({
        mediaTypes: MediaTypeOptions.All,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setMediaUri(result.assets[0].uri);
      }
    } catch {
      Toast.show({ type: 'error', text1: 'Could not open photo library' });
    }
  }

  const selectedCat = CATEGORIES.find((c) => c.key === category)!;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="close" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Create Post</Text>
        <Button
          label="Post"
          onPress={() => mutation.mutate()}
          loading={mutation.isPending}
          size="sm"
          style={{ paddingHorizontal: 20 }}
        />
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {/* Author row */}
        <View style={styles.authorRow}>
          <Avatar uri={user?.profile_photo} name={user?.full_name} role={user?.role} size={44} />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.authorName}>{anonymous ? 'Anonymous' : user?.full_name}</Text>
            <TouchableOpacity
              style={styles.anonToggle}
              onPress={() => setAnon(!anonymous)}
            >
              <Ionicons name={anonymous ? 'eye-off-outline' : 'eye-outline'} size={14} color={Colors.primary} />
              <Text style={styles.anonText}>{anonymous ? 'Posting anonymously' : 'Post as yourself'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Text input */}
        <Input
          placeholder="What's happening in your area? Share an alert, update, or story..."
          value={text}
          onChangeText={setText}
          multiline
          style={styles.textInput}
        />

        {/* Category selector */}
        <Text style={styles.sectionLabel}>Category</Text>
        <View style={styles.catGrid}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[
                styles.catChip,
                category === cat.key && { backgroundColor: cat.color, borderColor: cat.color },
              ]}
              onPress={() => setCategory(cat.key)}
            >
              <Ionicons
                name={cat.icon}
                size={14}
                color={category === cat.key ? '#fff' : cat.color}
              />
              <Text style={[styles.catText, category === cat.key && { color: '#fff' }]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Media picker */}
        <Text style={styles.sectionLabel}>Attach Photo/Video (optional)</Text>
        <TouchableOpacity style={styles.mediaPicker} onPress={pickMedia}>
          {mediaUri ? (
            <View style={styles.mediaPreview}>
              <Image source={{ uri: mediaUri }} style={styles.mediaImg} />
              <TouchableOpacity
                style={styles.removeMedia}
                onPress={() => Alert.alert('Remove media?', '', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Remove', onPress: () => setMediaUri(null) },
                ])}
              >
                <Ionicons name="close-circle" size={24} color={Colors.error} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.mediaEmpty}>
              <Ionicons name="image-outline" size={32} color={Colors.textDisabled} />
              <Text style={styles.mediaHint}>Tap to add photo or video</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Info note */}
        <View style={styles.noteRow}>
          <Ionicons name="information-circle-outline" size={16} color={Colors.textSecondary} />
          <Text style={styles.noteText}>Posts are reviewed by admins before appearing in the community feed.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: Colors.background },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn:      { width: 40, height: 40, justifyContent: 'center' },
  title:        { fontSize: 17, fontWeight: '800', color: Colors.text },
  body:         { padding: 16, gap: 12 },
  authorRow:    { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  authorName:   { fontWeight: '700', fontSize: 15, color: Colors.text },
  anonToggle:   { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  anonText:     { fontSize: 12, color: Colors.primary },
  textInput:    { minHeight: 120, textAlignVertical: 'top' },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  catGrid:      { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catChip:      { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface },
  catText:      { fontSize: 12, fontWeight: '600', color: Colors.text },
  mediaPicker:  { borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12, borderStyle: 'dashed', overflow: 'hidden', minHeight: 100 },
  mediaEmpty:   { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 8 },
  mediaHint:    { fontSize: 13, color: Colors.textDisabled },
  mediaPreview: { position: 'relative' },
  mediaImg:     { width: '100%', height: 200, resizeMode: 'cover' },
  removeMedia:  { position: 'absolute', top: 8, right: 8, backgroundColor: '#fff', borderRadius: 12 },
  noteRow:      { flexDirection: 'row', gap: 6, alignItems: 'flex-start', backgroundColor: Colors.divider, padding: 10, borderRadius: 8 },
  noteText:     { flex: 1, fontSize: 12, color: Colors.textSecondary, lineHeight: 16 },
});
