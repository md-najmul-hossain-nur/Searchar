import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { volunteerApi } from '@api/volunteer.api';
import { Button } from '@components/ui/Button';
import { Colors } from '@constants/colors';
import Toast from 'react-native-toast-message';

export function SubmitProofScreen() {
  const navigation = useNavigation<any>();
  const route      = useRoute<any>();
  const missionId  = route.params?.missionId as number;

  const [fileUri, setFileUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function pick() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Toast.show({ type: 'error', text1: 'Permission required' }); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) setFileUri(result.assets[0].uri);
  }

  async function submit() {
    if (!fileUri) { Toast.show({ type: 'error', text1: 'Select a file first' }); return; }
    setLoading(true);
    try {
      await volunteerApi.submitProof(missionId, fileUri);
      Toast.show({ type: 'success', text1: 'Proof submitted successfully' });
      navigation.goBack();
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
        <Text style={styles.headerTitle}>Submit Mission Proof</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.label}>Upload photo or video evidence of mission completion</Text>

        <TouchableOpacity style={styles.picker} onPress={pick}>
          {fileUri ? (
            <Image source={{ uri: fileUri }} style={styles.preview} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="cloud-upload-outline" size={48} color={Colors.primary} />
              <Text style={styles.placeholderText}>Tap to select file</Text>
              <Text style={styles.placeholderSub}>Photo or Video</Text>
            </View>
          )}
        </TouchableOpacity>

        <Button
          label={fileUri ? 'Submit Proof' : 'Select File First'}
          onPress={submit}
          loading={loading}
          disabled={!fileUri}
          fullWidth
          size="lg"
          style={{ marginTop: 24 }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: Colors.background },
  header:          { backgroundColor: Colors.roles.volunteer, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  headerTitle:     { fontSize: 18, fontWeight: '700', color: '#fff' },
  body:            { flex: 1, padding: 24 },
  label:           { fontSize: 14, color: Colors.textSecondary, marginBottom: 20, lineHeight: 20 },
  picker:          { borderRadius: 16, borderWidth: 2, borderColor: Colors.primary, borderStyle: 'dashed', overflow: 'hidden' },
  preview:         { width: '100%', height: 240 },
  placeholder:     { height: 200, alignItems: 'center', justifyContent: 'center', gap: 8 },
  placeholderText: { fontSize: 16, fontWeight: '600', color: Colors.primary },
  placeholderSub:  { fontSize: 13, color: Colors.textSecondary },
});
