import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/Theme';
import { ChevronLeft, Info, Mail, Globe, MapPin, ShieldCheck, HeartPulse, Zap } from 'lucide-react-native';
import api from '../services/api';

const AboutScreen = ({ navigation }: any) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAboutInfo();
  }, []);

  const fetchAboutInfo = async () => {
    try {
      const response = await api.get('/public/about');
      setData(response.data.data);
    } catch (error) {
      console.error('Failed to fetch about info', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About LifeQR</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* App Logo/Icon Simulation */}
        <View style={styles.logoCard}>
          <View style={styles.iconCircle}>
            <ShieldCheck size={48} color={COLORS.primary} strokeWidth={2.5} />
          </View>
          <Text style={styles.appName}>{data?.appName}</Text>
          <Text style={styles.tagline}>{data?.tagline}</Text>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>v{data?.version}</Text>
          </View>
        </View>

        {/* Story Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Story</Text>
          <Text style={styles.description}>{data?.description}</Text>
        </View>

        {/* Mission & Vision */}
        <View style={styles.row}>
          <View style={[styles.miniCard, { backgroundColor: '#EBFBFF' }]}>
            <Zap size={24} color="#00B4D8" />
            <Text style={styles.miniTitle}>Mission</Text>
            <Text style={styles.miniText}>{data?.mission}</Text>
          </View>
          <View style={[styles.miniCard, { backgroundColor: '#FFF5F5' }]}>
            <HeartPulse size={24} color={COLORS.primary} />
            <Text style={styles.miniTitle}>Vision</Text>
            <Text style={styles.miniText}>{data?.vision}</Text>
          </View>
        </View>

        {/* Features List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Core Features</Text>
          {data?.features.map((feature: string, index: number) => (
            <View key={index} style={styles.featureItem}>
              <View style={styles.dot} />
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        {/* Footer / Contact */}
        <View style={styles.footer}>
          <Text style={styles.footerTitle}>Developed by {data?.founder}</Text>
          
          <View style={styles.contactRow}>
            <TouchableOpacity onPress={() => Linking.openURL(`mailto:${data?.contact.email}`)} style={styles.contactBtn}>
              <Mail size={18} color={COLORS.muted} />
              <Text style={styles.contactText}>Email</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL(data?.contact.website)} style={styles.contactBtn}>
              <Globe size={18} color={COLORS.muted} />
              <Text style={styles.contactText}>Website</Text>
            </TouchableOpacity>
            <View style={styles.contactBtn}>
              <MapPin size={18} color={COLORS.muted} />
              <Text style={styles.contactText}>{data?.contact.address}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.m, backgroundColor: COLORS.surface },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  backButton: { padding: SPACING.xs },
  content: { padding: SPACING.l, gap: SPACING.xl },
  logoCard: { alignItems: 'center', backgroundColor: COLORS.surface, padding: SPACING.xl, borderRadius: BORDER_RADIUS.l, ...SHADOWS.medium },
  iconCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: COLORS.primary + '15', justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.m },
  appName: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  tagline: { fontSize: 14, color: COLORS.primary, fontWeight: '600', marginBottom: SPACING.m },
  versionBadge: { backgroundColor: '#F1F3F5', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  versionText: { fontSize: 12, color: COLORS.muted, fontWeight: '700' },
  section: { gap: SPACING.s },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  description: { fontSize: 15, color: COLORS.text, lineHeight: 22, opacity: 0.8 },
  row: { flexDirection: 'row', gap: SPACING.m },
  miniCard: { flex: 1, padding: SPACING.m, borderRadius: BORDER_RADIUS.m, gap: 4 },
  miniTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  miniText: { fontSize: 12, color: COLORS.text, opacity: 0.7, lineHeight: 16 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: SPACING.m, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F3F5' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary },
  featureText: { fontSize: 15, color: COLORS.text },
  footer: { marginTop: SPACING.xl, alignItems: 'center', gap: SPACING.m, paddingBottom: SPACING.xxl },
  footerTitle: { fontSize: 14, fontWeight: '600', color: COLORS.muted },
  contactRow: { flexDirection: 'row', gap: SPACING.l },
  contactBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  contactText: { fontSize: 13, color: COLORS.muted, fontWeight: '500' }
});

export default AboutScreen;
