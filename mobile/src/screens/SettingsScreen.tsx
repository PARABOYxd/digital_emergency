import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  SafeAreaView,
  ScrollView,
  Alert
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/Theme';
import { ChevronLeft, LogOut, Info, ShieldCheck, BellRing } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';

const SettingItem = ({ icon: Icon, title, value, onPress, color = COLORS.text }: any) => (
  <TouchableOpacity style={styles.item} onPress={onPress}>
    <View style={[styles.iconBox, { backgroundColor: color + '15' }]}>
      <Icon size={22} color={color} />
    </View>
    <View style={styles.itemContent}>
      <Text style={[styles.itemTitle, { color }]}>{title}</Text>
      {value && <Text style={styles.itemValue}>{value}</Text>}
    </View>
  </TouchableOpacity>
);

const SettingsScreen = ({ navigation }: any) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          <SettingItem icon={Info} title="Phone Number" value={user?.phone} />
          <SettingItem 
            icon={ShieldCheck} 
            title="Subscription" 
            value={user?.isPremium ? 'Premium Plan' : 'Free Plan'} 
            onPress={() => navigation.navigate('Subscription')}
            color={!user?.isPremium ? COLORS.primary : COLORS.success}
          />
        </View>

        <Text style={styles.sectionTitle}>App Settings</Text>
        <View style={styles.card}>
          <SettingItem icon={BellRing} title="Notifications" onPress={() => {}} />
          <SettingItem icon={Info} title="About LifeQR App" onPress={() => navigation.navigate('About')} />
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={22} color={COLORS.danger} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Version 1.0.0 (Beta)</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.m,
    paddingVertical: SPACING.m,
    backgroundColor: COLORS.surface,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  backButton: {
    padding: SPACING.xs,
  },
  content: {
    padding: SPACING.l,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.s,
    marginTop: SPACING.l,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.m,
    overflow: 'hidden',
    ...SHADOWS.light,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.m,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.s,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.m,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  itemValue: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFE5E5',
    height: 55,
    borderRadius: BORDER_RADIUS.m,
    marginTop: SPACING.xxl,
    gap: SPACING.s,
  },
  logoutText: {
    color: COLORS.danger,
    fontSize: 16,
    fontWeight: '700',
  },
  version: {
    textAlign: 'center',
    marginTop: SPACING.l,
    color: COLORS.muted,
    fontSize: 12,
  }
});

export default SettingsScreen;
