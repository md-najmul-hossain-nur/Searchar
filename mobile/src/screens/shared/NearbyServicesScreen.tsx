import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Linking, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Card } from '@components/ui/Card';
import { Colors } from '@constants/colors';

interface ServiceCategory {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  query: string;
  emergencyNumber?: string;
  description: string;
}

const SERVICES: ServiceCategory[] = [
  {
    key: 'hospital',
    label: 'Hospitals',
    icon: 'medical',
    color: '#c62828',
    query: 'hospital near me',
    emergencyNumber: '999',
    description: 'Find nearest hospitals & clinics',
  },
  {
    key: 'police',
    label: 'Police Station',
    icon: 'shield',
    color: Colors.roles.policeman,
    query: 'police station near me',
    emergencyNumber: '999',
    description: 'Nearest police stations',
  },
  {
    key: 'fire',
    label: 'Fire Station',
    icon: 'flame',
    color: '#e65100',
    query: 'fire station near me',
    emergencyNumber: '199',
    description: 'Fire brigade & rescue',
  },
  {
    key: 'ambulance',
    label: 'Ambulance',
    icon: 'car',
    color: '#2e7d32',
    query: 'ambulance service near me',
    emergencyNumber: '199',
    description: 'Emergency ambulance services',
  },
  {
    key: 'pharmacy',
    label: 'Pharmacy',
    icon: 'medkit',
    color: '#00838f',
    query: 'pharmacy near me',
    description: 'Nearby pharmacies & drug stores',
  },
  {
    key: 'blood',
    label: 'Blood Bank',
    icon: 'water',
    color: '#ad1457',
    query: 'blood bank near me',
    description: 'Blood donation & supply centers',
  },
];

const EMERGENCY_NUMBERS = [
  { label: 'National Emergency', number: '999',  color: '#c62828', icon: 'call' as const },
  { label: 'Fire Service',       number: '199',  color: '#e65100', icon: 'flame' as const },
  { label: 'Ambulance',          number: '199',  color: '#2e7d32', icon: 'car' as const },
  { label: 'Coast Guard',        number: '156',  color: '#1565c0', icon: 'boat' as const },
];

export function NearbyServicesScreen() {
  const navigation = useNavigation<any>();
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locLoading, setLocLoading] = useState(false);

  useEffect(() => { requestLocation(); }, []);

  async function requestLocation() {
    setLocLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocLoading(false);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    } catch {}
    setLocLoading(false);
  }

  function openMapSearch(service: ServiceCategory) {
    let url: string;
    if (location) {
      // Search near current location
      url = `https://www.google.com/maps/search/${encodeURIComponent(service.query)}/@${location.lat},${location.lng},14z`;
    } else {
      url = `https://www.google.com/maps/search/${encodeURIComponent(service.query)}`;
    }
    Linking.openURL(url).catch(() =>
      Alert.alert('Error', 'Could not open Google Maps')
    );
  }

  function callNumber(number: string) {
    Linking.openURL(`tel:${number}`).catch(() =>
      Alert.alert('Error', 'Cannot make call')
    );
  }

  function openFullMap() {
    if (location) {
      Linking.openURL(`https://www.google.com/maps/@${location.lat},${location.lng},15z`);
    } else {
      Linking.openURL('https://www.google.com/maps');
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Nearby Emergency Services</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Location banner */}
        <TouchableOpacity style={styles.mapBanner} onPress={openFullMap} activeOpacity={0.88}>
          <View style={styles.mapBannerLeft}>
            <Ionicons name="map" size={32} color="#fff" />
            <View>
              <Text style={styles.mapBannerTitle}>Open Map</Text>
              <Text style={styles.mapBannerSub}>
                {locLoading
                  ? 'Getting your location...'
                  : location
                  ? `Location found • Tap to open Google Maps`
                  : 'Tap to open Google Maps'}
              </Text>
            </View>
          </View>
          {locLoading
            ? <ActivityIndicator color="#fff" />
            : <Ionicons name="chevron-forward" size={22} color="rgba(255,255,255,0.8)" />
          }
        </TouchableOpacity>

        {/* Emergency Numbers */}
        <Text style={styles.sectionTitle}>Emergency Hotlines</Text>
        <View style={styles.numbersGrid}>
          {EMERGENCY_NUMBERS.map((e) => (
            <TouchableOpacity
              key={e.number + e.label}
              style={[styles.numberCard, { borderTopColor: e.color, borderTopWidth: 3 }]}
              onPress={() => callNumber(e.number)}
              activeOpacity={0.8}
            >
              <View style={[styles.numberIcon, { backgroundColor: e.color + '18' }]}>
                <Ionicons name={e.icon} size={22} color={e.color} />
              </View>
              <Text style={[styles.numberDigit, { color: e.color }]}>{e.number}</Text>
              <Text style={styles.numberLabel}>{e.label}</Text>
              <View style={styles.callBtn}>
                <Ionicons name="call" size={14} color={e.color} />
                <Text style={[styles.callText, { color: e.color }]}>Call</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Service categories */}
        <Text style={styles.sectionTitle}>Find Nearby Services</Text>
        <Text style={styles.sectionSub}>Tap any card to search on Google Maps near you</Text>
        {SERVICES.map((s) => (
          <TouchableOpacity key={s.key} onPress={() => openMapSearch(s)} activeOpacity={0.82}>
            <Card style={styles.serviceCard}>
              <View style={[styles.serviceIcon, { backgroundColor: s.color + '18' }]}>
                <Ionicons name={s.icon} size={28} color={s.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.serviceLabel}>{s.label}</Text>
                <Text style={styles.serviceDesc}>{s.description}</Text>
              </View>
              <View style={styles.serviceRight}>
                {s.emergencyNumber && (
                  <TouchableOpacity
                    style={[styles.callChip, { backgroundColor: s.color }]}
                    onPress={() => callNumber(s.emergencyNumber!)}
                  >
                    <Ionicons name="call" size={12} color="#fff" />
                    <Text style={styles.callChipText}>{s.emergencyNumber}</Text>
                  </TouchableOpacity>
                )}
                <Ionicons name="map-outline" size={20} color={Colors.textSecondary} />
              </View>
            </Card>
          </TouchableOpacity>
        ))}

        {/* Location note */}
        {!location && !locLoading && (
          <TouchableOpacity style={styles.locNote} onPress={requestLocation}>
            <Ionicons name="location-outline" size={18} color={Colors.primary} />
            <Text style={styles.locNoteText}>Enable location for better results</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: Colors.background },
  topBar:          { backgroundColor: '#c62828', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  topBarTitle:     { flex: 1, textAlign: 'center', color: '#fff', fontWeight: '700', fontSize: 17 },
  mapBanner:       { margin: 16, backgroundColor: '#c62828', borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  mapBannerLeft:   { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  mapBannerTitle:  { color: '#fff', fontWeight: '800', fontSize: 18 },
  mapBannerSub:    { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },
  sectionTitle:    { fontSize: 16, fontWeight: '700', color: Colors.text, marginHorizontal: 16, marginTop: 8, marginBottom: 4 },
  sectionSub:      { fontSize: 12, color: Colors.textSecondary, marginHorizontal: 16, marginBottom: 12 },
  numbersGrid:     { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 10, marginBottom: 8 },
  numberCard:      { width: '46%', backgroundColor: Colors.surface, borderRadius: 12, padding: 14, alignItems: 'center', gap: 4, borderWidth: 1, borderColor: Colors.border },
  numberIcon:      { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  numberDigit:     { fontSize: 22, fontWeight: '900' },
  numberLabel:     { fontSize: 11, color: Colors.textSecondary, textAlign: 'center' },
  callBtn:         { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  callText:        { fontSize: 12, fontWeight: '700' },
  serviceCard:     { marginHorizontal: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 14 },
  serviceIcon:     { width: 54, height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  serviceLabel:    { fontWeight: '700', fontSize: 15, color: Colors.text },
  serviceDesc:     { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  serviceRight:    { alignItems: 'flex-end', gap: 6 },
  callChip:        { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  callChipText:    { color: '#fff', fontSize: 11, fontWeight: '700' },
  locNote:         { flexDirection: 'row', alignItems: 'center', gap: 8, margin: 16, backgroundColor: Colors.primary + '12', borderRadius: 10, padding: 14, borderWidth: 1, borderColor: Colors.primary + '30' },
  locNoteText:     { flex: 1, fontSize: 13, color: Colors.primary, fontWeight: '600' },
});
