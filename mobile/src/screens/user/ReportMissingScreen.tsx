import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Image, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { missingApi } from '@api/missing.api';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Colors } from '@constants/colors';
import Toast from 'react-native-toast-message';

export function ReportMissingScreen() {
  const navigation = useNavigation<any>();

  const [form, setForm] = useState({
    full_name: '', gender: '', age: '', last_seen_location: '',
    last_seen_date: '', physical_description: '',
    reporter_name: '', reporter_phone: '',
  });
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);

  function update(key: string) {
    return (value: string) => setForm((f) => ({ ...f, [key]: value }));
  }

  async function pickPhoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Toast.show({ type: 'error', text1: 'Gallery permission required' }); return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [3, 4],
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function handleSubmit() {
    if (!form.full_name || !form.last_seen_location) {
      Toast.show({ type: 'error', text1: 'Full name and last seen location are required' }); return;
    }
    setLoading(true);
    try {
      const id = await missingApi.submit({
        ...form,
        age: form.age ? parseInt(form.age) : undefined,
        photoUri: photoUri ?? undefined,
      });
      Toast.show({ type: 'success', text1: 'Report submitted', text2: `Report #${id} has been created` });
      navigation.goBack();
    } catch (err: unknown) {
      Toast.show({ type: 'error', text1: 'Submission failed', text2: (err as Error).message });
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
        <Text style={styles.headerTitle}>Report Missing Person</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">

          <Text style={styles.section}>Person Details</Text>
          <Input label="Full Name *" value={form.full_name} onChangeText={update('full_name')} placeholder="Missing person's full name" leftIcon="person-outline" />
          <Input label="Gender" value={form.gender} onChangeText={update('gender')} placeholder="Male / Female / Other" leftIcon="male-female-outline" />
          <Input label="Age (approx)" value={form.age} onChangeText={update('age')} placeholder="e.g. 25" keyboardType="number-pad" leftIcon="calendar-outline" />
          <Input label="Physical Description" value={form.physical_description} onChangeText={update('physical_description')} placeholder="Height, clothing, distinguishing features..." multiline numberOfLines={3} leftIcon="body-outline" />

          <Text style={styles.section}>Last Seen</Text>
          <Input label="Last Seen Location *" value={form.last_seen_location} onChangeText={update('last_seen_location')} placeholder="Area, city, landmark" leftIcon="location-outline" />
          <Input label="Last Seen Date" value={form.last_seen_date} onChangeText={update('last_seen_date')} placeholder="YYYY-MM-DD" leftIcon="calendar-outline" />

          <Text style={styles.section}>Your Contact</Text>
          <Input label="Your Name" value={form.reporter_name} onChangeText={update('reporter_name')} placeholder="Your full name" leftIcon="person-outline" />
          <Input label="Your Phone" value={form.reporter_phone} onChangeText={update('reporter_phone')} placeholder="01XXXXXXXXX" keyboardType="phone-pad" leftIcon="call-outline" />

          <Text style={styles.section}>Photo</Text>
          <TouchableOpacity style={styles.photoPicker} onPress={pickPhoto}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="camera" size={36} color={Colors.textSecondary} />
                <Text style={styles.photoText}>Tap to add photo</Text>
              </View>
            )}
          </TouchableOpacity>

          <Button label="Submit Report" onPress={handleSubmit} loading={loading} fullWidth size="lg" style={{ marginTop: 24, marginBottom: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: Colors.background },
  header:          { backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingTop: 12 },
  headerTitle:     { fontSize: 18, fontWeight: '700', color: '#fff' },
  form:            { padding: 20 },
  section:         { fontSize: 15, fontWeight: '700', color: Colors.primary, marginBottom: 12, marginTop: 8 },
  photoPicker:     { borderRadius: 12, borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed', overflow: 'hidden', marginBottom: 8 },
  photoPreview:    { width: '100%', height: 200, resizeMode: 'cover' },
  photoPlaceholder:{ height: 120, alignItems: 'center', justifyContent: 'center', gap: 8 },
  photoText:       { color: Colors.textSecondary, fontSize: 14 },
});
