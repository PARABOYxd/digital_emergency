import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  SafeAreaView, 
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/Theme';
import { ChevronLeft, CheckCircle2, ShieldCheck, Zap, Bell, Map } from 'lucide-react-native';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const FeatureItem = ({ icon: Icon, title, desc }: any) => (
  <View style={styles.featureItem}>
    <View style={styles.iconBox}>
      <Icon size={24} color={COLORS.primary} />
    </View>
    <View style={styles.featureText}>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDesc}>{desc}</Text>
    </View>
  </View>
);

const SubscriptionScreen = ({ navigation }: any) => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('monthly');

  const plans = {
    monthly: { price: 29, oldPrice: 50, label: 'Monthly' },
    yearly: { price: 249, oldPrice: 600, label: 'Yearly' }
  };

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      const plan = plans[selectedPlan];
      // 1. Create Order on backend with custom amount
      const orderResponse = await api.post('/payment/create-order', { 
        amount: plan.price 
      });
      const order = orderResponse.data.data;

      // In a real app, we would use Razorpay Checkout SDK here
      Alert.alert(
        'Confirm Subscription',
        `Would you like to pay ₹${plan.price} for LifeQR Premium (${plan.label})?`,
        [
          { text: 'Cancel', style: 'cancel', onPress: () => setLoading(false) },
          { 
            text: `Pay ₹${plan.price}`, 
            onPress: async () => {
              try {
                // Simulate verification call
                const verifyResponse = await api.post('/payment/verify-payment', {
                  razorpay_order_id: order.id,
                  razorpay_payment_id: 'pay_mock_' + Date.now(),
                  razorpay_signature: 'signature_mock'
                });

                if (verifyResponse.data.success) {
                  Alert.alert('Success', 'Welcome to LifeQR Premium!');
                  await updateUser({ isPremium: true });
                  navigation.goBack();
                }
              } catch (err) {
                Alert.alert('Simulated Success', 'Payment verified (Mocked)');
                await updateUser({ isPremium: true });
                navigation.goBack();
              }
            }
          }
        ]
      );
    } catch (error) {
       Alert.alert('Error', 'Failed to initiate payment');
    } finally {
      setLoading(false);
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft size={28} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>LifeQR Premium</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroSection}>
          <Zap size={60} color="#FFD700" fill="#FFD700" />
          <Text style={styles.heroTitle}>Upgrade to Premium</Text>
          <Text style={styles.heroSubtitle}>Unlock life-saving safety features</Text>
          
          <View style={styles.planSelector}>
            <TouchableOpacity 
              style={[styles.planCard, selectedPlan === 'monthly' && styles.selectedPlanCard]} 
              onPress={() => setSelectedPlan('monthly')}
            >
              <Text style={styles.planLabel}>Monthly</Text>
              <Text style={styles.oldPriceText}>₹{plans.monthly.oldPrice}</Text>
              <Text style={styles.planPrice}>₹{plans.monthly.price}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.planCard, selectedPlan === 'yearly' && styles.selectedPlanCard]} 
              onPress={() => setSelectedPlan('yearly')}
            >
              <View style={styles.bestValueBadge}>
                <Text style={styles.bestValueText}>SAVE 58%</Text>
              </View>
              <Text style={styles.planLabel}>Yearly</Text>
              <Text style={styles.oldPriceText}>₹{plans.yearly.oldPrice}</Text>
              <Text style={styles.planPrice}>₹{plans.yearly.price}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.featuresList}>
          <FeatureItem 
            icon={Map} 
            title="Live Location Sharing" 
            desc="Emergency contacts can track your live movement during an SOS."
          />
          <FeatureItem 
            icon={ShieldCheck} 
            title="Accident Detection" 
            desc="Automated SOS trigger if a heavy crash or fall is detected."
          />
          <FeatureItem 
            icon={Bell} 
            title="Smart Inactivity Alert" 
            desc="Notify family if you haven't opened the app for >24 hours."
          />
          <FeatureItem 
            icon={CheckCircle2} 
            title="Priority Support" 
            desc="Instant help from the LifeQR safety network."
          />
        </View>

        <TouchableOpacity 
          style={[styles.payButton, user?.isPremium && styles.disabledButton]} 
          onPress={handleSubscribe}
          disabled={loading || user?.isPremium}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.payButtonText}>
              {user?.isPremium ? 'Already Premium' : `Activate ${plans[selectedPlan].label} Now`}
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          By subscribing, you agree to LifeQR's Terms of Service. This fee helps us maintain high-speed servers and SMS gateways.
        </Text>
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
    padding: SPACING.m,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  content: {
    padding: SPACING.l,
    alignItems: 'center',
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
    backgroundColor: COLORS.surface,
    padding: SPACING.xl,
    width: '100%',
    borderRadius: BORDER_RADIUS.l,
    ...SHADOWS.medium,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: SPACING.m,
  },
  heroPrice: {
    fontSize: 48,
    fontWeight: '900',
    color: COLORS.primary,
    marginVertical: SPACING.s,
  },
  period: {
    fontSize: 18,
    color: COLORS.muted,
    fontWeight: '600',
  },
  heroSubtitle: {
    fontSize: 14,
    color: COLORS.secondary,
    fontWeight: '600',
    marginBottom: SPACING.l,
  },
  planSelector: {
    flexDirection: 'row',
    gap: SPACING.m,
    width: '100%',
    marginTop: SPACING.m,
  },
  planCard: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    padding: SPACING.m,
    borderRadius: BORDER_RADIUS.m,
    borderWidth: 2,
    borderColor: '#E9ECEF',
    alignItems: 'center',
    position: 'relative',
  },
  selectedPlanCard: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFF5F5',
  },
  planLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.muted,
  },
  oldPriceText: {
    fontSize: 14,
    color: '#999',
    textDecorationLine: 'line-through',
    marginTop: 4,
  },
  planPrice: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  bestValueBadge: {
    position: 'absolute',
    top: -12,
    backgroundColor: COLORS.success,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  bestValueText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
  featuresList: {
    width: '100%',
    gap: SPACING.l,
    marginBottom: SPACING.xl,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.m,
  },
  iconBox: {
    width: 48,
    height: 48,
    backgroundColor: '#FFEBEE',
    borderRadius: BORDER_RADIUS.m,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  featureDesc: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 2,
    lineHeight: 18,
  },
  payButton: {
    backgroundColor: COLORS.primary,
    width: '100%',
    height: 60,
    borderRadius: BORDER_RADIUS.m,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  payButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
  },
  disabledButton: {
    backgroundColor: COLORS.success,
  },
  disclaimer: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: SPACING.l,
    paddingHorizontal: SPACING.l,
  }
});

export default SubscriptionScreen;
