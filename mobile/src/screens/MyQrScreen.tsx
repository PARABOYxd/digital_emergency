import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  ActivityIndicator,
  Image,
  Share,
  Alert,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/Theme';
import { ChevronLeft, Download, Share2, CornerDownRight, ShieldAlert } from 'lucide-react-native';
import ViewShot from "react-native-view-shot";
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import api from '../services/api';

const MyQrScreen = ({ navigation }: any) => {
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [qrData, setQrData] = useState<{ qrId: string, qrImageUrl: string } | null>(null);
  const viewShotRef = React.useRef<any>(null);

  useEffect(() => {
    fetchQrCode();
  }, []);

  const fetchQrCode = async () => {
    try {
      const response = await api.get('/qrcode/my-qr');
      setQrData(response.data.data);
    } catch (error) {
      console.error('Failed to fetch QR Code', error);
      Alert.alert('Error', 'Failed to generate QR Code');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!qrData) return;
    try {
      await Share.share({
        message: `My LifeQR Emergency Profile Link: https://herd.app/emergency/${qrData.qrId}`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleDownload = async () => {
    if (!qrData) return;
    setDownloading(true);
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync(true);
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Gallery access is needed to save your QR ID.');
        setDownloading(false);
        return;
      }

      const uri = await viewShotRef.current.capture();
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('LifeQR', asset, false);
      
      Alert.alert('Saved!', 'Your QR ID card has been saved to your gallery.');
    } catch (error) {
      console.error(error);
      Alert.alert('Download Failed', 'Could not save QR card. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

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
        <Text style={styles.headerTitle}>My Emergency QR</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.instruction}>
          Display this QR code to responders or print it for your vehicle/wallet.
        </Text>

        <ViewShot ref={viewShotRef} options={{ format: "jpg", quality: 0.9 }} style={{ width: '100%' }}>
          <View style={styles.qrCard}>
            <View style={styles.emergencyBanner}>
              <ShieldAlert size={24} color={COLORS.white} fill={COLORS.white} />
              <View>
                <Text style={styles.emergencyText}>IN CASE OF EMERGENCY</Text>
                <Text style={styles.scanPrompt}>SCAN FOR MEDICAL INFO</Text>
              </View>
            </View>

            <View style={styles.qrHeader}>
              <Text style={styles.qrLabel}>LifeQR IDENTITY</Text>
              <Text style={styles.qrIdText}>ID: {qrData?.qrId.toUpperCase()}</Text>
            </View>
            
            <View style={styles.qrPlaceholder}>
              {qrData?.qrImageUrl ? (
                <Image 
                  source={{ uri: qrData.qrImageUrl }} 
                  style={styles.qrImage} 
                  resizeMode="contain"
                />
              ) : (
                <ActivityIndicator color={COLORS.primary} />
              )}
            </View>

            <View style={styles.qrFooter}>
              <Text style={styles.footerText}>Always scan LifeQR in accidents</Text>
            </View>
          </View>
        </ViewShot>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <Share2 size={24} color={COLORS.secondary} />
            <Text style={styles.actionText}>Share Link</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.primaryAction]} 
            onPress={handleDownload}
            disabled={downloading}
          >
            {downloading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Download size={24} color={COLORS.white} />
                <Text style={[styles.actionText, { color: COLORS.white }]}>Download Card</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.tipCard}>
          <CornerDownRight size={20} color={COLORS.muted} style={{ marginRight: 8 }} />
          <Text style={styles.tipText}>
            Pro Tip: Set this QR as your phone lockscreen wallpaper for instant access.
          </Text>
        </View>
      </View>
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
    flex: 1,
    padding: SPACING.l,
    alignItems: 'center',
    gap: SPACING.xl,
  },
  instruction: {
    fontSize: 15,
    color: COLORS.muted,
    textAlign: 'center',
    paddingHorizontal: SPACING.m,
  },
  qrCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.l,
    borderRadius: BORDER_RADIUS.l,
    width: '100%',
    alignItems: 'center',
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  qrHeader: {
    width: '100%',
    alignItems: 'center',
    marginVertical: SPACING.m,
  },
  emergencyBanner: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.s,
    paddingHorizontal: SPACING.m,
    borderRadius: BORDER_RADIUS.m,
    width: '100%',
    gap: SPACING.s,
    marginBottom: SPACING.s,
  },
  emergencyText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  scanPrompt: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    opacity: 0.9,
  },
  qrLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: 2,
  },
  qrIdText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 4,
  },
  qrPlaceholder: {
    width: 250,
    height: 250,
    backgroundColor: '#F8F9FA',
    borderRadius: BORDER_RADIUS.m,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.m,
  },
  qrImage: {
    width: '100%',
    height: '100%',
  },
  qrFooter: {
    marginTop: SPACING.m,
  },
  footerText: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.m,
    width: '100%',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    height: 55,
    borderRadius: BORDER_RADIUS.m,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.secondary + '40',
    gap: SPACING.s,
    ...SHADOWS.light,
  },
  primaryAction: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: '#F1F3F5',
    padding: SPACING.m,
    borderRadius: BORDER_RADIUS.m,
    alignItems: 'center',
    marginTop: SPACING.m,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.muted,
    fontStyle: 'italic',
  }
});

export default MyQrScreen;
