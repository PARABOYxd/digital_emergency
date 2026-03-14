import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  Alert,
  ScrollView,
  SafeAreaView as RNSafeAreaView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/Theme';
import { Phone, CheckCircle2, User as UserIcon } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const LoginScreen = () => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isNewUser, setIsNewUser] = useState(false);
  
  const { login } = useAuth();

  const handleRequestOtp = async () => {
    setError(null);
    if (phone.length < 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    setLoading(true);
    try {
      console.log('[DEBUG] Requesting OTP for:', phone);
      // Backend handles OTP generation and sending (via SMS/Log)
      const response = await api.post('/auth/request-otp', { phone });
      console.log('[DEBUG] Backend response:', response.data);
      
      setIsNewUser(!!response.data.data.isNewUser);
      setShowOtp(true);
      Alert.alert('OTP Sent', 'Check your messages (or backend logs in dev) for the code.');
    } catch (err: any) {
      console.error('[DEBUG] Error in handleRequestOtp:', err);
      const msg = err.response?.data?.message || err.message || 'Unknown network error';
      setError(`Failed to send OTP: ${msg}`);
      Alert.alert('Connection Error', `Could not connect to server: ${msg}. Make sure your phone is on the same WiFi as your PC (${api.defaults.baseURL})`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      setError('Please enter a 6-digit OTP');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Login directly with Phone and OTP via Backend
      await login(phone, otp, name || undefined);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'OTP Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const ErrorDisplay = () => error ? (
    <View style={styles.errorContainer}>
      <Text style={styles.errorText}>{error}</Text>
    </View>
  ) : null;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.inner}>
            <View style={styles.header}>
              <Text style={styles.logoText}>LifeQR</Text>
              <Text style={styles.tagline}>Digital Emergency Profile</Text>
            </View>

            <View style={styles.formCard}>
              <Text style={styles.title}>
                {!showOtp ? 'Welcome Back' : 'Verification'}
              </Text>
              <Text style={styles.subtitle}>
                {!showOtp 
                  ? 'Enter your phone number to continue' 
                  : `Enter the code sent to ${phone}`}
              </Text>

              <ErrorDisplay />

              {!showOtp ? (
                <View style={styles.inputContainer}>
                  <View style={styles.inputWrapper}>
                    <Phone size={20} color={COLORS.muted} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Phone Number"
                      keyboardType="phone-pad"
                      value={phone}
                      onChangeText={setPhone}
                      maxLength={10}
                    />
                  </View>
                  
                  <TouchableOpacity 
                    style={styles.button}
                    onPress={handleRequestOtp}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color={COLORS.white} />
                    ) : (
                      <Text style={styles.buttonText}>Send OTP</Text>
                    )}
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.inputContainer}>
                  {isNewUser && (
                    <View style={styles.inputWrapper}>
                      <UserIcon size={20} color={COLORS.muted} style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="Full Name (for new users)"
                        value={name}
                        onChangeText={setName}
                      />
                    </View>
                  )}

                  <View style={styles.inputWrapper}>
                    <CheckCircle2 size={20} color={COLORS.muted} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Enter 6-digit OTP"
                      keyboardType="number-pad"
                      value={otp}
                      onChangeText={setOtp}
                      maxLength={6}
                    />
                  </View>

                  <TouchableOpacity 
                    style={[styles.button, { backgroundColor: COLORS.success }]}
                    onPress={handleVerifyOtp}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color={COLORS.white} />
                    ) : (
                      <Text style={styles.buttonText}>Verify & Login</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => setShowOtp(false)} style={styles.secondaryButton}>
                    <Text style={styles.secondaryButtonText}>Back to Phone</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  inner: {
    flex: 1,
    padding: SPACING.l,
    justifyContent: 'center',
    minHeight: '100%',
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
    marginTop: Platform.OS === 'ios' ? 0 : 40,
  },
  logoText: {
    fontSize: 42,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: 4,
  },
  tagline: {
    fontSize: 16,
    color: COLORS.secondary,
    fontWeight: '500',
    marginTop: SPACING.s,
  },
  formCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.l,
    borderRadius: BORDER_RADIUS.l,
    ...SHADOWS.medium,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.muted,
    marginBottom: SPACING.xl,
  },
  inputContainer: {
    gap: SPACING.m,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F3F5',
    borderRadius: BORDER_RADIUS.m,
    paddingHorizontal: SPACING.m,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  inputIcon: {
    marginRight: SPACING.s,
  },
  input: {
    flex: 1,
    height: 50,
    color: COLORS.text,
    fontSize: 16,
  },
  button: {
    backgroundColor: COLORS.primary,
    height: 55,
    borderRadius: BORDER_RADIUS.m,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.s,
    ...SHADOWS.light,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    alignItems: 'center',
    padding: SPACING.s,
  },
  secondaryButtonText: {
    color: COLORS.secondary,
    fontWeight: '600',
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

export default LoginScreen;
