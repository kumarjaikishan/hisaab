import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  doc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBICkzFV7dVbNkoJt0Nhd9RR-Rzuq6h9rA',
  authDomain: 'hisaab-d0164.firebaseapp.com',
  projectId: 'hisaab-d0164',
  storageBucket: 'hisaab-d0164.firebasestorage.app',
  messagingSenderId: '621744517723',
  appId: '1:621744517723:web:dc827aa9cf7a8a18b0c57e',
  measurementId: 'G-HRMMEM9XLF',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

function getUserDocRef(uid) {
  return doc(db, 'users', uid);
}

export function formatAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in cancelled';
    case 'auth/popup-blocked':
      return 'Popup blocked — please allow popups for this site';
    case 'auth/configuration-not-found':
      return 'Authentication is not initialized yet — click Get started in Firebase Console → Security → Authentication and enable Google';
    case 'auth/operation-not-allowed':
      return 'Enable Google Sign-In in Firebase Console → Security → Authentication';
    case 'auth/unauthorized-domain':
      return 'Add this domain to Firebase Console → Authentication → Settings → Authorized domains';
    case 'auth/network-request-failed':
      return 'Network error — check your internet connection';
    case 'permission-denied':
      return 'Firestore rules blocked access — publish the per-user rules in Firebase Console';
    default:
      return error?.message || 'Cloud sync error';
  }
}

export function watchAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGooglePopup() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFromFirebase() {
  await signOut(auth);
}

/**
 * Listens in real time to users/{uid} in Firestore.
 * Calls onData({ exists, data, fromCache }) on every update.
 */
export function subscribeUserData(uid, onData, onError) {
  const ref = getUserDocRef(uid);
  return onSnapshot(
    ref,
    (snapshot) => {
      onData({
        exists: snapshot.exists(),
        data: snapshot.exists() ? snapshot.data() : null,
        fromCache: snapshot.metadata.fromCache,
      });
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

/**
 * Saves the user's Hisaab state to users/{uid} in Firestore.
 */
export async function saveUserData(uid, { calendars, activeCalendarId, profile, settings }) {
  const ref = getUserDocRef(uid);
  await setDoc(
    ref,
    {
      calendars,
      activeCalendarId: activeCalendarId || null,
      profile: {
        name: profile?.name || '',
        avatarDataUrl: profile?.avatarDataUrl || '',
      },
      settings: {
        theme: settings?.theme === 'dark' ? 'dark' : 'light',
        accent: typeof settings?.accent === 'string' ? settings.accent : 'slate',
      },
      updatedAt: serverTimestamp(),
      clientUpdatedAt: Date.now(),
    },
    { merge: true }
  );
}
