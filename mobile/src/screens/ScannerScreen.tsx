import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Linking from 'expo-linking';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/Theme';
import { ChevronLeft, Zap, ZapOff } from 'lucide-react-native';

const ScannerScreen = ({ navigation }: any) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [torch, setTorch] = useState(false);

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarcodeScanned = ({ type, data }: any) => {
    if (scanned) return;
    setScanned(true);
    
    // Check if it's a LifeQR URL
    if (data.includes('herd.app/emergency/')) {
      const qrId = data.split('/').pop();
          Alert.alert(
            "QR Scanned",
            `Do you want to view profile ID: ${qrId}?`,
            [
              { text: "Cancel", onPress: () => setScanned(false), style: "cancel" },
              { text: "View", onPress: () => {
                Linking.openURL(data);
                setScanned(false);
              }}
            ]
          );
    } else {
      Alert.alert("Invalid QR", "This does not appear to be a LifeQR Emergency QR code.", [
        { text: "OK", onPress: () => setScanned(false) }
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ChevronLeft size={28} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan Emergency QR</Text>
        <TouchableOpacity onPress={() => setTorch(!torch)} style={styles.torchButton}>
          {torch ? <Zap size={24} color={COLORS.warning} /> : <ZapOff size={24} color={COLORS.white} />}
        </TouchableOpacity>
      </View>

      <CameraView 
        style={styles.camera} 
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      >
        <View style={styles.overlay}>
          <View style={styles.unfocusedContainer}></View>
          <View style={styles.focusedContainer}>
            <View style={styles.markerWrapper}>
                <View style={[styles.marker, styles.topLeft]} />
                <View style={[styles.marker, styles.topRight]} />
                <View style={[styles.marker, styles.bottomLeft]} />
                <View style={[styles.marker, styles.bottomRight]} />
            </View>
          </View>
          <View style={styles.unfocusedContainer}>
             <Text style={styles.instructionText}>Center the QR code in the box to scan</Text>
          </View>
        </View>
      </CameraView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.m,
    paddingVertical: SPACING.m,
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
  },
  backButton: {
    padding: SPACING.xs,
  },
  torchButton: {
    padding: SPACING.xs,
  },
  camera: {
    flex: 1,
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
    color: COLORS.white,
    fontSize: 16,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: SPACING.m,
    borderRadius: BORDER_RADIUS.m,
    alignSelf: 'center',
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  unfocusedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  focusedContainer: {
    width: 280,
    height: 280,
    alignSelf: 'center',
  },
  markerWrapper: {
    flex: 1,
  },
  marker: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: COLORS.primary,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  instructionText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 20,
    textAlign: 'center',
    paddingHorizontal: 40,
  }
});

export default ScannerScreen;
