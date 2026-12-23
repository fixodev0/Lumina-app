import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';

const app = initializeApp({
  apiKey: 'AIzaSyCdIuOYMqoIqUp8JieIIEVQwjzouxah5hw',
  authDomain: 'lumina-653b0.firebaseapp.com',
  projectId: 'lumina-653b0',
  storageBucket: 'lumina-653b0.firebasestorage.app',
  messagingSenderId: '501018586127',
  appId: '1:501018586127:web:9d5a6210e4bd3381f6077a',
});

export const auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
export default app;
export const db = getFirestore(app);
