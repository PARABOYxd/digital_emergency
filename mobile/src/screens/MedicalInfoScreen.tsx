import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  SafeAreaView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/Theme';
import { Save, ChevronLeft, HeartPulse, ShieldAlert, Pill, User, Mail, MapPin } from 'lucide-react-native';
import api from '../services/api';

const InputField = ({ label, icon: Icon, value, onChangeText, placeholder, multiline = false, ...props }: any) => (
  <View style={styles.inputGroup}>
    <Text style={styles.label}>{label}</Text>
    <View style={[styles.inputWrapper, multiline && styles.multilineWrapper]}>
      <Icon size={20} color={COLORS.secondary} style={styles.inputIcon} />
      <TextInput
        style={[styles.input, multiline && styles.multilineInput]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        {...props}
      />
    </View>
  </View>
);

const MedicalInfoScreen = ({ navigation }: any) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState({
    age: '',
    email: '',
    address: '',
    bloodGroup: '',
    allergies: '',
    diseases: '',
    currentMedicines: '',
    doctorName: '',
    doctorPhone: '',
    hospitalPref: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/medical-profile/my-profile');
      if (response.data.data.profile) {
        const p = response.data.data.profile;
        setProfile({
          ...p,
          age: p.age ? p.age.toString() : '',
          email: p.email || '',
          address: p.address || '',
          bloodGroup: p.bloodGroup || '',
          allergies: p.allergies || '',
          diseases: p.diseases || '',
          currentMedicines: p.currentMedicines || '',
          doctorName: p.doctorName || '',
          doctorPhone: p.doctorPhone || '',
          hospitalPref: p.hospitalPref || ''
        });
      }
    } catch (err) {
      console.error('Failed to fetch profile', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      await api.put('/medical-profile/my-profile', profile);
      Alert.alert('Success', 'Profile updated successfully');
      navigation.goBack();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile. Please check your internet.');
    } finally {
      setSaving(false);
    }
  };

  const ErrorDisplay = () => error ? (
    <View style={styles.errorContainer}>
      <Text style={styles.errorText}>{error}</Text>
    </View>
  ) : null;


  if (loading) {
    return (
      <View style={styles.center}>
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
        <Text style={styles.headerTitle}>Update Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          {saving ? <ActivityIndicator color={COLORS.primary} /> : <Save size={24} color={COLORS.primary} />}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.infoBox}>
          <HeartPulse size={24} color={COLORS.primary} />
          <Text style={styles.infoBoxText}>This information will be visible to responders via your QR ID.</Text>
        </View>

        <ErrorDisplay />

        <Text style={styles.sectionTitle}>Personal Information</Text>

        <InputField 
          label="Email Address" 
          icon={Mail} 
          value={profile.email} 
          onChangeText={(v: string) => setProfile({...profile, email: v})}
          placeholder="yourname@gmail.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <View style={{ flexDirection: 'row', gap: SPACING.l }}>
          <View style={{ flex: 1 }}>
            <InputField 
              label="Age" 
              icon={User} 
              value={profile.age} 
              onChangeText={(v: string) => setProfile({...profile, age: v})}
              placeholder="e.g. 25"
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1.5 }}>
            <InputField 
              label="Blood Group" 
              icon={HeartPulse} 
              value={profile.bloodGroup} 
              onChangeText={(v: string) => setProfile({...profile, bloodGroup: v})}
              placeholder="e.g. O+"
            />
          </View>
        </View>

        <InputField 
          label="Home Address" 
          icon={MapPin} 
          value={profile.address} 
          onChangeText={(v: string) => setProfile({...profile, address: v})}
          placeholder="Complete address (for emergency use)"
          multiline={true}
        />

        <Text style={styles.sectionTitle}>Medical Information</Text>

        <InputField 
          label="Allergies" 
          icon={ShieldAlert} 
          value={profile.allergies} 
          onChangeText={(v: string) => setProfile({...profile, allergies: v})}
          placeholder="Pollen, Penicillin, Peanuts..."
          multiline={true}
        />

        <InputField 
          label="Chronic Diseases" 
          icon={ShieldAlert} 
          value={profile.diseases} 
          onChangeText={(v: string) => setProfile({...profile, diseases: v})}
          placeholder="Diabetes, Asthma, Heart Condition..."
          multiline={true}
        />

        <InputField 
          label="Current Medicines" 
          icon={Pill} 
          value={profile.currentMedicines} 
          onChangeText={(v: string) => setProfile({...profile, currentMedicines: v})}
          placeholder="Name and dosage"
          multiline={true}
        />

        <Text style={styles.sectionTitle}>Emergency Doctor</Text>

        <InputField 
          label="Doctor Name" 
          icon={User} 
          value={profile.doctorName} 
          onChangeText={(v: string) => setProfile({...profile, doctorName: v})}
          placeholder="Dr. Shyamlal"
        />

        <InputField 
          label="Doctor Phone" 
          icon={User} 
          value={profile.doctorPhone} 
          onChangeText={(v: string) => setProfile({...profile, doctorPhone: v})}
          placeholder="Phone Number"
          keyboardType="phone-pad"
        />

        <InputField 
          label="Preferred Hospital" 
          icon={HeartPulse} 
          value={profile.hospitalPref} 
          onChangeText={(v: string) => setProfile({...profile, hospitalPref: v})}
          placeholder="Name of your preferred hospital"
        />

        <TouchableOpacity 
          style={styles.saveButton} 
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.saveButtonText}>Save Profile</Text>}
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.m,
    paddingVertical: SPACING.m,
    backgroundColor: COLORS.surface,
    ...SHADOWS.light,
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
    gap: SPACING.l,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#E8F5E9',
    padding: SPACING.m,
    borderRadius: BORDER_RADIUS.m,
    alignItems: 'center',
  },
  infoBoxText: {
    flex: 1,
    fontSize: 13,
    color: '#2E7D32',
    marginLeft: SPACING.s,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: SPACING.m,
  },
  inputGroup: {
    gap: SPACING.s,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.secondary,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.m,
    borderRadius: BORDER_RADIUS.m,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    ...SHADOWS.light,
  },
  multilineWrapper: {
    alignItems: 'flex-start',
    paddingVertical: SPACING.s,
  },
  inputIcon: {
    marginTop: 12,
    marginRight: SPACING.s,
  },
  input: {
    flex: 1,
    height: 50,
    color: COLORS.text,
    fontSize: 16,
  },
  multilineInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    height: 55,
    borderRadius: BORDER_RADIUS.m,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.m,
    ...SHADOWS.medium,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
  },
  errorContainer: {
    backgroundColor: '#FFE5E5',
    padding: SPACING.m,
    borderRadius: BORDER_RADIUS.m,
    marginBottom: SPACING.m,
    borderWidth: 1,
    borderColor: '#FFB2B2',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  }
});

export default MedicalInfoScreen;
