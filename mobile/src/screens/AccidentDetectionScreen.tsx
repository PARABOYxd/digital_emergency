import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/Theme';
import { ChevronLeft, ShieldAlert, Activity, AlertTriangle } from 'lucide-react-native';
import { Accelerometer } from 'expo-sensors';
import api from '../services/api';

const AccidentDetectionScreen = ({ navigation }: any) => {
  const [isEnabled, setIsEnabled] = useState(true);
  const [subscription, setSubscription] = useState<any>(null);
  const [crashDetected, setCrashDetected] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    fetchEvents();
    if (isEnabled) subscribe();
    return () => unsubscribe();
  }, [isEnabled]);

  const subscribe = () => {
    Accelerometer.setUpdateInterval(500);
    setSubscription(
      Accelerometer.addListener(accelerometerData => {
        const { x, y, z } = accelerometerData;
        const totalForce = Math.sqrt(x * x + y * y + z * z);
        
        // Typical crash detection threshold: > 4g
        if (totalForce > 4) {
          triggerAlert();
        }
      })
    );
  };

  const unsubscribe = () => {
    subscription && subscription.remove();
    setSubscription(null);
  };

  const fetchEvents = async () => {
    try {
      const response = await api.get('/premium/accidents/my-events');
      setEvents(response.data.data.events);
    } catch (error) {
      console.error('Failed to fetch accident events', error);
    }
  };

  const triggerAlert = () => {
    if (crashDetected) return;
    setCrashDetected(true);
    setCountdown(30);
  };

  useEffect(() => {
    let timer: any;
    if (crashDetected && countdown > 0) {
      timer = setInterval(() => setCountdown(c => c - 1), 1000);
    } else if (crashDetected && countdown === 0) {
      sendAlert();
    }
    return () => clearInterval(timer);
  }, [crashDetected, countdown]);

  const sendAlert = async () => {
    try {
      await api.post('/premium/accidents/report', { type: 'CRASH' });
      Alert.alert('Alert Sent', 'Emergency contacts have been notified of the detected impact.');
      setCrashDetected(false);
      fetchEvents();
    } catch (error) {
      Alert.alert('Error', 'Failed to send accident alert.');
      setCrashDetected(false);
    }
  };

  const cancelAlert = () => {
    setCrashDetected(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Modal visible={crashDetected} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.alertModal}>
            <AlertTriangle size={60} color={COLORS.danger} />
            <Text style={styles.modalTitle}>CRASH DETECTED!</Text>
            <Text style={styles.modalText}>Sending alert to emergency contacts in:</Text>
            <Text style={styles.countdown}>{countdown}</Text>
            <TouchableOpacity style={styles.cancelBtn} onPress={cancelAlert}>
              <Text style={styles.cancelBtnText}>I'M OKAY (CANCEL)</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Accident Detection</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Activity size={32} color={isEnabled ? COLORS.success : COLORS.muted} />
            <View style={{ flex: 1, marginLeft: SPACING.m }}>
              <Text style={styles.statusTitle}>Detection Status</Text>
              <Text style={[styles.statusValue, { color: isEnabled ? COLORS.success : COLORS.muted }]}>
                {isEnabled ? 'ACTIVE' : 'DISABLED'}
              </Text>
            </View>
            <Switch 
              value={isEnabled} 
              onValueChange={setIsEnabled}
              trackColor={{ false: '#DDD', true: COLORS.success + '80' }}
              thumbColor={isEnabled ? COLORS.success : '#FFF'}
            />
          </View>
        </View>

        <View style={styles.infoBox}>
          <ShieldAlert size={24} color={COLORS.primary} />
          <Text style={styles.infoText}>
            This feature uses phone sensors to detect heavy impacts. A force &gt; 4g will trigger an automatic alert.
          </Text>
        </View>

        <Text style={styles.subtitle}>Recent Events</Text>
        {events.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No accidents detected. Drive safe! 🚗</Text>
          </View>
        ) : (
          <View style={styles.eventList}>
            {events.map((event, idx) => (
              <View key={idx} style={styles.eventItem}>
                <View style={styles.eventDot} />
                <Text style={styles.eventText}>{event.type} detected on {new Date(event.createdAt).toLocaleDateString()}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.m, backgroundColor: COLORS.surface },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  backButton: { padding: SPACING.xs },
  content: { padding: SPACING.l, gap: SPACING.xl },
  statusCard: { backgroundColor: COLORS.surface, padding: SPACING.l, borderRadius: BORDER_RADIUS.m, ...SHADOWS.medium },
  statusHeader: { flexDirection: 'row', alignItems: 'center' },
  statusTitle: { fontSize: 14, color: COLORS.muted },
  statusValue: { fontSize: 20, fontWeight: '800' },
  infoBox: { flexDirection: 'row', backgroundColor: '#FFF5F5', padding: SPACING.m, borderRadius: BORDER_RADIUS.m, gap: SPACING.m, alignItems: 'center' },
  infoText: { flex: 1, fontSize: 13, color: COLORS.primary, fontWeight: '500' },
  subtitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginTop: SPACING.m },
  emptyState: { padding: SPACING.xl, alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.m, borderStyle: 'dashed', borderWidth: 1, borderColor: '#DDD' },
  emptyText: { color: COLORS.muted, fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  alertModal: { backgroundColor: COLORS.white, width: '100%', borderRadius: BORDER_RADIUS.l, padding: 30, alignItems: 'center' },
  modalTitle: { fontSize: 28, fontWeight: '900', color: COLORS.danger, marginTop: 20 },
  modalText: { fontSize: 16, textAlign: 'center', marginTop: 10, color: COLORS.text },
  countdown: { fontSize: 80, fontWeight: '900', color: COLORS.text, marginVertical: 30 },
  cancelBtn: { backgroundColor: COLORS.success, paddingHorizontal: 30, paddingVertical: 15, borderRadius: BORDER_RADIUS.round },
  cancelBtnText: { color: COLORS.white, fontSize: 18, fontWeight: '800' },
  eventList: { gap: SPACING.m },
  eventItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, padding: SPACING.m, borderRadius: BORDER_RADIUS.m, ...SHADOWS.light },
  eventDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.danger, marginRight: 15 },
  eventText: { fontSize: 14, color: COLORS.text, fontWeight: '600' }
});

export default AccidentDetectionScreen;
