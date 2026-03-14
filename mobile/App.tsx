import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth, AuthProvider } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import MedicalInfoScreen from './src/screens/MedicalInfoScreen';
import ContactsScreen from './src/screens/ContactsScreen';
import MyQrScreen from './src/screens/MyQrScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import SubscriptionScreen from './src/screens/SubscriptionScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import LiveLocationScreen from './src/screens/LiveLocationScreen';
import AccidentDetectionScreen from './src/screens/AccidentDetectionScreen';
import DocumentsScreen from './src/screens/DocumentsScreen';
import AboutScreen from './src/screens/AboutScreen';
import { View, ActivityIndicator } from 'react-native';
import { COLORS } from './src/constants/Theme';

const Stack = createNativeStackNavigator();

const Navigation = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="MedicalInfo" component={MedicalInfoScreen} />
            <Stack.Screen name="Contacts" component={ContactsScreen} />
            <Stack.Screen name="MyQr" component={MyQrScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Subscription" component={SubscriptionScreen} />
            <Stack.Screen name="Scanner" component={ScannerScreen} />
            <Stack.Screen name="LiveLocation" component={LiveLocationScreen} />
            <Stack.Screen name="AccidentDetection" component={AccidentDetectionScreen} />
            <Stack.Screen name="Documents" component={DocumentsScreen} />
            <Stack.Screen name="About" component={AboutScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Navigation />
    </AuthProvider>
  );
}
