import { initializeApp, getApps, getApp } from "firebase/app";
// @ts-ignore
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const firebaseConfig = {
  apiKey: "AIzaSyAIs-G31XwsZPtWiTOOKQAFWIzPZT6yjbQ",
  authDomain: "lifeqr-678fc.firebaseapp.com",
  projectId: "lifeqr-678fc",
  storageBucket: "lifeqr-678fc.firebasestorage.app",
  messagingSenderId: "82101876179",
  appId: "1:82101876179:android:5979dde14815caa1b6ab26"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);

// Initialize Auth with persistence if not already done
// Note: initializeAuth should only be called if Auth hasn't been initialized yet.
// In most Expo environments, getAuth(app) is preferred after initial setup.
// We keep it simple to ensure the base functionality works.
export default app;
