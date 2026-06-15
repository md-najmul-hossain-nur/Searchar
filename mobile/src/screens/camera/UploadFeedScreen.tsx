import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, Switch, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { apiClient } from '@api/client';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Colors } from '@constants/colors';
import Toast from 'react-native-toast-message';

export function UploadFeedScreen() {
  const navigation = useNavigation<any>();
  const [feedLabel, setFeedLabel]     = useState('');
  const [location, setLocation]       = useState('');
  const [allowAI, setAllowAI]         = useState(true);
  const [allowPublic, setAllowPublic] = useState(false);
  const [videoUri, setVideoUri]       = useState<string | null>(null);
  const [loading, setLoading]         = useState(false);

  async function pickVideo() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Toast.show({ type: 'error', text1: 'Permission required' }); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) setVideoUri(result.assets[0].uri);
  }

  async function submit() {
    if (!feedLabel || !location) {
      Toast.show({ type: 'error', text1: 'Feed label and location are required' }); return;
    }
    setLoading(true);
    try {
      const form = new FormData();
      form.append('action', 'upload_feed');
      form.append('feed_label', feedLabel);
      form.append('camera_location', location);
      form.append('allow_ai_detection', allowAI ? '1' : '0');
      form.append('allow_public_viewing', allowPublic ? '1' : '0');
      if (videoUri) {
        const filename = videoUri.split('/').pop() ?? 'video.mp4';
        const ext = filename.split('.').pop()?.toLowerCase() ?? 'mp4';
        form.append('video', { uri: videoUri, name: filename, type: `video/${ext}` } as unknown as Blob);
      }

      const { data } = await apiClient.post('/mobile_camera.php?action=upload_feed', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data.success) {
        Toast.show({ type: 'success', text1: 'Feed added successfully' });
        navigation.goBack();
      } else {
        Toast.show({ type: 'error', text1: data.error ?? 'Upload failed' });
      }
    } catch (err: unknown) {
      Toast.show({ type: 'error', text1: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Camera Feed</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Input label="Feed Label *" value={feedLabel} onChangeText={setFeedLabel} placeholder="e.g. Front Gate Camera" leftIcon="camera-outline" />
          <Input label="Camera Location *" value={location} onChangeText={setLocation} placeholder="e.g. Mirpur 10, Dhaka" leftIcon="location-outline" />

          <View style={styles.switchRow}>
            <View>
              <Text style={styles.switchLabel}>Allow AI Detection</Text>
              <Text style={styles.switchSub}>Automatically detect fire and missing persons</Text>
            </View>
            <Switch value={allowAI} onValueChange={setAllowAI} trackColor={{ true: Colors.primary }} />
          </View>

          <View style={styles.switchRow}>
            <View>
              <Text style={styles.switchLabel}>Allow Public Viewing</Text>
              <Text style={styles.switchSub}>Show this feed on the public map</Text>
            </View>
            <Switch value={allowPublic} onValueChange={setAllowPublic} trackColor={{ true: Colors.primary }} />
          </View>

          <Text style={styles.sectionLabel}>Video File (optional)</Text>
          <TouchableOpacity style={styles.videoPicker} onPress={pickVideo}>
            {videoUri ? (
              <View style={styles.videoSelected}>
                <Ionicons name="checkmark-circle" size={32} color={Colors.success} />
                <Text style={styles.videoName} numberOfLines={1}>{videoUri.split('/').pop()}</Text>
              </View>
            ) : (
              <View style={styles.videoPlaceholder}>
                <Ionicons name="videocam-outline" size={36} color={Colors.textSecondary} />
                <Text style={styles.videoText}>Select video file</Text>
              </View>
            )}
          </TouchableOpacity>

          <Button label="Add Feed" onPress={submit} loading={loading} fullWidth size="lg" style={{ marginTop: 24, marginBottom: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: Colors.background },
  header:          { backgroundColor: Colors.roles.contributor, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  headerTitle:     { fontSize: 18, fontWeight: '700', color: '#fff' },
  body:            { padding: 20 },
  switchRow:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.border },
  switchLabel:     { fontWeight: '600', fontSize: 14, color: Colors.text },
  switchSub:       { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  sectionLabel:    { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 8 },
  videoPicker:     { borderRadius: 12, borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed', overflow: 'hidden' },
  videoSelected:   { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16 },
  videoName:       { flex: 1, fontSize: 13, color: Colors.text },
  videoPlaceholder:{ height: 100, alignItems: 'center', justifyContent: 'center', gap: 8 },
  videoText:       { fontSize: 14, color: Colors.textSecondary },
});
