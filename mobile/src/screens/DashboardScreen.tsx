import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  StatusBar,
  Alert,
  ActivityIndicator,
  Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/Theme';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldAlert,
  Phone,
  FileText,
  Stethoscope,
  QrCode,
  Users,
  MapPin,
  Settings,
  Info
} from 'lucide-react-native';

const ICON_MAP: any = {
  QrCode,
  Phone,
  Stethoscope,
  Users,
  MapPin,
  ShieldAlert,
  FileText,
  Settings,
};

import * as Location from 'expo-location';
import api from '../services/api';

const DashboardScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [sosLoading, setSosLoading] = React.useState(false);
  const [features, setFeatures] = React.useState<any[]>([]);
  const [loadingConfig, setLoadingConfig] = React.useState(true);

  React.useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await api.get('/config/features');
      setFeatures(response.data.data.features);
    } catch (error) {
      console.error('Failed to fetch features', error);
    } finally {
      setLoadingConfig(false);
    }
  };

  const handleSos = async () => {
    const isPremium = user?.isPremium;

    Alert.alert(
      'Emergency SOS',
      isPremium 
        ? 'Notify contacts with your location and medical info?' 
        : 'Call your emergency contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'YES, PROCEED', 
          style: 'destructive',
          onPress: async () => {
            setSosLoading(true);
            try {
              let latitude = 0, longitude = 0;
              try {
                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status === 'granted') {
                  let location = await Location.getCurrentPositionAsync({});
                  latitude = location.coords.latitude;
                  longitude = location.coords.longitude;
                }
              } catch (e) {
                console.warn('Location permission failed', e);
              }

              const response = await api.post('/sos/trigger', { latitude, longitude });
              const { primaryContact } = response.data.data;

              if (primaryContact?.phone) {
                if (isPremium) {
                  Alert.alert('SOS Alerts Sent', `SMS sent to contacts. Calling ${primaryContact.name}...`, [
                    { text: 'OK', onPress: () => Linking.openURL(`tel:${primaryContact.phone}`) }
                  ]);
                } else {
                  Linking.openURL(`tel:${primaryContact.phone}`);
                }
                return;
              } else {
                if (!isPremium) {
                  Alert.alert('No Contacts', 'No emergency contacts found. Calling 112 instead.', [
                    { text: 'CALL 112', onPress: () => Linking.openURL('tel:112') }
                  ]);
                  return;
                }
              }
            } catch (error) {
              console.error('SOS trigger failed', error);
            } finally {
              setSosLoading(false);
            }
            
            // Final fallback
            Linking.openURL('tel:112');
          }
        }
      ]
    );
  };

  const handleAction = (item: any) => {
    if (item.premium && !user?.isPremium) {
      Alert.alert(
        'Premium Feature',
        `${item.title} is a premium feature. Upgrade now to unlock!`,
        [
          { text: 'Close', style: 'cancel' },
          { text: 'UPGRADE', onPress: () => navigation.navigate('Subscription') }
        ]
      );
      return;
    }

    if (item.route === 'EmergencyCall') {
      Alert.alert(
        'Emergency Call',
        'Do you want to call emergency services (112)?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'CALL', onPress: () => Linking.openURL('tel:112') }
        ]
      );
      return;
    }

    if (item.route) navigation.navigate(item.route);
  };

  // use features from state instead of static menuItems
  const menuItems = features;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header Section */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name?.split(' ')[0] || 'User'} 👋</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TouchableOpacity 
              style={styles.infoIconCircle}
              onPress={() => navigation.navigate('About')}
            >
              <Info size={20} color={COLORS.muted} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.statusBadge, 
                !user?.isPremium && { backgroundColor: '#FFF5F5', borderColor: COLORS.primary, borderWidth: 1 }
              ]}
              onPress={() => navigation.navigate('Subscription')}
            >
              <View style={[styles.statusDot, { backgroundColor: user?.isPremium ? COLORS.success : COLORS.primary }]} />
              <Text style={[styles.statusText, !user?.isPremium && { color: COLORS.primary }]}>
                {user?.isPremium ? 'Premium' : 'Free Plan'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* SOS Section */}
        <View style={styles.sosContainer}>
          <Text style={styles.sosTitle}>In an Emergency?</Text>
          <Text style={styles.sosSubtitle}>Press the button to alert your contacts</Text>
          
          <TouchableOpacity 
            style={styles.sosButton} 
            activeOpacity={0.8}
            onPress={handleSos}
            disabled={sosLoading}
          >
            <View style={styles.sosInnerCircle}>
              {sosLoading ? (
                <ActivityIndicator size="large" color={COLORS.white} />
              ) : (
                <>
                  <ShieldAlert size={60} color={COLORS.white} strokeWidth={2.5} />
                  <Text style={styles.sosText}>SOS</Text>
                </>
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* Action Grid */}
        <View style={styles.gridContainer}>
          {loadingConfig ? (
            <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 40 }} />
          ) : (
            menuItems.map((item, index) => {
              const IconComponent = ICON_MAP[item.icon] || Settings;
              return (
                <TouchableOpacity 
                  key={index} 
                  style={[styles.gridItem, item.premium && !user?.isPremium && { opacity: 0.7 }]}
                  onPress={() => handleAction(item)}
                >
                  <View style={[styles.iconBox, { backgroundColor: item.color + '20' }]}>
                    <IconComponent size={28} color={item.color} />
                    {item.premium && !user?.isPremium && (
                      <View style={styles.lockBadge}>
                        <StatusBar barStyle="light-content" />
                        <Settings size={12} color={COLORS.white} />
                      </View>
                    )}
                  </View>
                  <Text style={styles.gridLabel}>{item.title}</Text>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* Safety Tip Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoIconBox}>
            <MapPin size={24} color={COLORS.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Safety Tip</Text>
            <Text style={styles.infoText}>Always keep your QR ID visible on your phone lock screen or vehicle.</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.l,
    paddingBottom: SPACING.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  greeting: {
    fontSize: 18,
    color: COLORS.muted,
  },
  userName: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.m,
    paddingVertical: SPACING.s,
    borderRadius: BORDER_RADIUS.round,
    ...SHADOWS.light,
  },
  infoIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.light,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  sosContainer: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.l,
    marginBottom: SPACING.xl,
    ...SHADOWS.medium,
  },
  sosTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
  },
  sosSubtitle: {
    fontSize: 14,
    color: COLORS.muted,
    marginBottom: SPACING.xl,
  },
  sosButton: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#FFE5E5',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  sosInnerCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  sosText: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 4,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.m,
    marginBottom: SPACING.xl,
  },
  gridItem: {
    width: '47%',
    backgroundColor: COLORS.surface,
    padding: SPACING.l,
    borderRadius: BORDER_RADIUS.m,
    alignItems: 'center',
    ...SHADOWS.light,
  },
  iconBox: {
    width: 55,
    height: 55,
    borderRadius: BORDER_RADIUS.m,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.m,
  },
  gridLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  lockBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.primary,
    padding: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.white,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.m,
    borderRadius: BORDER_RADIUS.m,
    alignItems: 'center',
    ...SHADOWS.light,
  },
  infoIconBox: {
    width: 45,
    height: 45,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.m,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  infoText: {
    fontSize: 12,
    color: COLORS.muted,
  }
});

export default DashboardScreen;
