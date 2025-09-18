// src/firebase.js

import {
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";


import { initializeApp } from "firebase/app";
import { getAuth, browserLocalPersistence, setPersistence, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID
};

// ---- Init ----


// Persist auth in this browser
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence);

export const db = getFirestore(app);

// ---- Providers + helpers (Google & Facebook) ----
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

const facebookProvider = new FacebookAuthProvider();
// If you only need email & public profile, defaults are fine.
// facebookProvider.addScope("public_profile");
// facebookProvider.addScope("email");

export function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export function signInWithFacebook() {
  return signInWithPopup(auth, facebookProvider);
}

export function logout() {
  return signOut(auth);
}

// ---- Local emulators in dev ----
if (import.meta.env.DEV) {
  try {
    connectAuthEmulator(auth, "http://localhost:9099");
  } catch {}
  try {
    connectFirestoreEmulator(db, "localhost", 8080);
  } catch {}
}
