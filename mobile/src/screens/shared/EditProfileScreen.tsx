import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { profileApi } from '@api/profile.api';
import { Input } from '@components/ui/Input';
import { Button } from '@components/ui/Button';
import { Avatar } from '@components/ui/Avatar';
import { LoadingSpinner } from '@components/ui/LoadingSpinner';
import { Colors } from '@constants/colors';
import Toast from 'react-native-toast-message';
import type { UserProfile } from '@t/user.types';

const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say'];

export function EditProfileScreen() {
  const navigation  = useNavigation<any>();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn:  profileApi.get,
  });

  const [form, setForm] = useState<Partial<UserProfile>>({});
  const [showGender, setShowGender] = useState(false);

  React.useEffect(() => {
    if (profile && Object.keys(form).length === 0) {
      setForm({
        full_name:    profile.full_name,
        bio:          profile.bio ?? '',
        date_of_birth:profile.date_of_birth ?? '',
        gender:       profile.gender ?? '',
        street:       profile.street ?? '',
        city:         profile.city ?? '',
        postal_code:  profile.postal_code ?? '',
        country:      profile.country ?? '',
      });
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: () => profileApi.update(form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      Toast.show({ type: 'success', text1: 'Profile updated successfully' });
      navigation.goBack();
    },
    onError: (e: Error) => Toast.show({ type: 'error', text1: e.message }),
  });

  const photoMutation = useMutation({
    mutationFn: async (field: 'profile_photo' | 'cover_photo') => {
      const { launchImageLibraryAsync, MediaTypeOptions } = await import('expo-image-picker');
      const result = await launchImageLibraryAsync({ mediaTypes: MediaTypeOptions.Images, quality: 0.8 });
      if (!result.canceled && result.assets[0]) {
        await profileApi.uploadPhoto(result.assets[0].uri, field);
        queryClient.invalidateQueries({ queryKey: ['profile'] });
        Toast.show({ type: 'success', text1: 'Photo updated' });
      }
    },
    onError: (e: Error) => Toast.show({ type: 'error', text1: e.message }),
  });

  function set(key: keyof UserProfile, val: string) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {/* Photo section */}
        <View style={styles.photoSection}>
          <View style={styles.avatarWrap}>
            <Avatar
              uri={profile?.profile_photo_url}
              name={profile?.full_name}
              size={80}
            />
            <TouchableOpacity
              style={styles.cameraBadge}
              onPress={() => photoMutation.mutate('profile_photo')}
            >
              <Ionicons name="camera" size={14} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.photoHint}>Tap camera icon to change photo</Text>
        </View>

        <Text style={styles.section}>Personal Information</Text>

        <Input
          label="Full Name"
          value={form.full_name ?? ''}
          onChangeText={(v) => set('full_name', v)}
          leftIcon="person-outline"
          placeholder="Your full name"
        />

        <Input
          label="Bio"
          value={form.bio ?? ''}
          onChangeText={(v) => set('bio', v)}
          leftIcon="chatbubble-outline"
          placeholder="Tell us about yourself"
          multiline
        />

        <Input
          label="Date of Birth"
          value={form.date_of_birth ?? ''}
          onChangeText={(v) => set('date_of_birth', v)}
          leftIcon="calendar-outline"
          placeholder="YYYY-MM-DD"
        />

        {/* Gender picker */}
        <View style={styles.inputWrap}>
          <Text style={styles.inputLabel}>Gender</Text>
          <TouchableOpacity
            style={styles.selectBox}
            onPress={() => setShowGender(!showGender)}
          >
            <Ionicons name="male-female-outline" size={18} color={Colors.textSecondary} style={{ marginRight: 8 }} />
            <Text style={form.gender ? styles.selectText : styles.selectPlaceholder}>
              {form.gender || 'Select gender'}
            </Text>
            <Ionicons name={showGender ? 'chevron-up' : 'chevron-down'} size={16} color={Colors.textSecondary} />
          </TouchableOpacity>
          {showGender && (
            <View style={styles.dropdown}>
              {GENDER_OPTIONS.map((g) => (
                <TouchableOpacity
                  key={g}
                  style={styles.dropdownItem}
                  onPress={() => { set('gender', g); setShowGender(false); }}
                >
                  <Text style={[styles.dropdownText, form.gender === g && styles.dropdownTextActive]}>{g}</Text>
                  {form.gender === g && <Ionicons name="checkmark" size={16} color={Colors.primary} />}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <Text style={styles.section}>Address</Text>

        <Input
          label="Street / Area"
          value={form.street ?? ''}
          onChangeText={(v) => set('street', v)}
          leftIcon="home-outline"
          placeholder="Street or area"
        />
        <Input
          label="City"
          value={form.city ?? ''}
          onChangeText={(v) => set('city', v)}
          leftIcon="business-outline"
          placeholder="City"
        />
        <Input
          label="Postal Code"
          value={form.postal_code ?? ''}
          onChangeText={(v) => set('postal_code', v)}
          leftIcon="mail-outline"
          placeholder="Postal / ZIP code"
          keyboardType="numeric"
        />
        <Input
          label="Country"
          value={form.country ?? ''}
          onChangeText={(v) => set('country', v)}
          leftIcon="earth-outline"
          placeholder="Country"
        />

        <Button
          label="Save Changes"
          onPress={() => updateMutation.mutate()}
          loading={updateMutation.isPending}
          fullWidth
          size="lg"
          style={{ marginTop: 12 }}
        />
        <Button
          label="Cancel"
          onPress={() => navigation.goBack()}
          variant="ghost"
          fullWidth
          style={{ marginTop: 8, marginBottom: 24 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: Colors.background },
  header:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn:         { width: 40, height: 40, justifyContent: 'center' },
  title:           { fontSize: 18, fontWeight: '800', color: Colors.text },
  body:            { padding: 16, gap: 4 },
  photoSection:    { alignItems: 'center', paddingVertical: 20 },
  avatarWrap:      { position: 'relative' },
  cameraBadge:     { position: 'absolute', bottom: 0, right: 0, backgroundColor: Colors.primary, borderRadius: 12, width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  photoHint:       { fontSize: 12, color: Colors.textSecondary, marginTop: 8 },
  section:         { fontSize: 13, fontWeight: '700', color: Colors.textSecondary, marginTop: 12, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  inputWrap:       { marginBottom: 4 },
  inputLabel:      { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 6 },
  selectBox:       { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 13 },
  selectText:      { flex: 1, fontSize: 15, color: Colors.text },
  selectPlaceholder:{ flex: 1, fontSize: 15, color: Colors.placeholder },
  dropdown:        { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: 10, marginTop: 2, overflow: 'hidden' },
  dropdownItem:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  dropdownText:    { fontSize: 15, color: Colors.text },
  dropdownTextActive: { color: Colors.primary, fontWeight: '700' },
});
