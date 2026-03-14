import * as admin from 'firebase-admin';
import { config } from './env';

/**
 * Firebase Admin Initialization
 * Ise use karne ke liye aapko 'firebase-service-account.json' file backend root mein rakhni hogi
 */
const initializeFirebase = () => {
  try {
    // Check if service account file exists or if env variables are provided
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
      console.log('Firebase Admin initialized successfully (via ENV)');
    } else {
      // Fallback to local file if it exists
      // admin.initializeApp({
      //   credential: admin.credential.cert(require('../../firebase-service-account.json'))
      // });
      console.warn('Firebase Service Account missing! Firebase Auth verification will fail.');
    }
  } catch (error) {
    console.error('Firebase initialization error:', error);
  }
};

export { admin, initializeFirebase };
