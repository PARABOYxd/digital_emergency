import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/Theme';
import { ChevronLeft, MapPin, Share2, StopCircle, RefreshCw } from 'lucide-react-native';
import * as Location from 'expo-location';
import api from '../services/api';

const LiveLocationScreen = ({ navigation }: any) => {
  const [isSharing, setIsSharing] = useState(false);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loading, setLoading] = useState(false);
  const locationSubscription = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    return () => {
      stopSharing();
    };
  }, []);

  const startSharing = async () => {
    try {
      setLoading(true);
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required for live sharing.');
        setLoading(false);
        return;
      }

      const initialLocation = await Location.getCurrentPositionAsync({});
      setLocation(initialLocation);
      await updateBackend(initialLocation);

      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 10, // Update every 10 meters
        },
        (newLocation) => {
          setLocation(newLocation);
          updateBackend(newLocation);
        }
      );

      setIsSharing(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to start location sharing.');
    } finally {
      setLoading(false);
    }
  };

  const stopSharing = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
    setIsSharing(false);
  };

  const updateBackend = async (loc: Location.LocationObject) => {
    try {
      await api.post('/premium/location/update', {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    } catch (error) {
      console.error('Failed to update live location on backend', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Live Location</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        <View style={[styles.mapPlaceholder, isSharing && { borderColor: COLORS.success, borderWidth: 3 }]}>
          {isSharing ? (
            <>
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
              <MapPin size={80} color={COLORS.success} />
              <Text style={styles.locationDetail}>
                Lat: {location?.coords.latitude.toFixed(4)}, Long: {location?.coords.longitude.toFixed(4)}
              </Text>
            </>
          ) : (
            <>
              <MapPin size={80} color={COLORS.muted} />
              <Text style={styles.mapText}>Sharing Inactive</Text>
            </>
          )}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.title}>Emergency Sharing</Text>
          <Text style={styles.description}>
            When active, your live location is updated on the server every 10 meters. Your emergency contacts can view it in real-time.
          </Text>
          
          <TouchableOpacity 
            style={[styles.shareButton, isSharing && { backgroundColor: COLORS.danger }]}
            onPress={isSharing ? stopSharing : startSharing}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : isSharing ? (
              <>
                <StopCircle size={24} color={COLORS.white} />
                <Text style={styles.shareText}>Stop Sharing</Text>
              </>
            ) : (
              <>
                <Share2 size={24} color={COLORS.white} />
                <Text style={styles.shareText}>Start Live Sharing</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.m, backgroundColor: COLORS.surface },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  backButton: { padding: SPACING.xs },
  content: { flex: 1, padding: SPACING.l, gap: SPACING.xl },
  mapPlaceholder: { flex: 1, backgroundColor: '#E9ECEF', borderRadius: BORDER_RADIUS.l, justifyContent: 'center', alignItems: 'center', ...SHADOWS.light, position: 'relative' },
  mapText: { marginTop: SPACING.m, fontSize: 18, fontWeight: '600', color: COLORS.muted },
  locationDetail: { marginTop: SPACING.s, fontSize: 14, color: COLORS.text, fontWeight: '500' },
  liveBadge: { position: 'absolute', top: 20, right: 20, backgroundColor: COLORS.white, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, ...SHADOWS.light },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.danger, marginRight: 6 },
  liveText: { fontSize: 12, fontWeight: '800', color: COLORS.danger },
  infoCard: { backgroundColor: COLORS.surface, padding: SPACING.l, borderRadius: BORDER_RADIUS.m, ...SHADOWS.medium },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.s },
  description: { fontSize: 14, color: COLORS.muted, marginBottom: SPACING.xl },
  shareButton: { backgroundColor: COLORS.primary, height: 55, borderRadius: BORDER_RADIUS.m, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: SPACING.s },
  shareText: { color: COLORS.white, fontSize: 18, fontWeight: '700' }
});

export default LiveLocationScreen;
