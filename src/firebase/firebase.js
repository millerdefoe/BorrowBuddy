// src/firebase/firebase.js
// Firebase core + providers + Firestore + Storage helpers
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  connectAuthEmulator,
} from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  getStorage,
  connectStorageEmulator,
} from "firebase/storage";

/* --------------------------------------------------------------------------
   1) App config (Vite env variables)
   Make sure these exist in your .env.local:
     VITE_FIREBASE_API_KEY=...
     VITE_FIREBASE_AUTH_DOMAIN=...
     VITE_FIREBASE_PROJECT_ID=...
     VITE_FIREBASE_STORAGE_BUCKET=...   <-- REQUIRED for Storage
     VITE_FIREBASE_MESSAGING_SENDER_ID=...
     VITE_FIREBASE_APP_ID=...
     // Toggle local emulators (Auth/Firestore/Storage):
     // VITE_USE_AUTH_EMULATOR=1  -> use emulators
     // VITE_USE_AUTH_EMULATOR=0  -> use real services
-------------------------------------------------------------------------- */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize core SDKs
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app); // <-- Storage enabled & exported

/* --------------------------------------------------------------------------
   2) Emulator toggle (env-flag based)
   With VITE_USE_AUTH_EMULATOR=1 we route Auth, Firestore, and Storage to
   localhost emulators (default ports: 9099, 8080, 9199).
-------------------------------------------------------------------------- */
const USE_AUTH_EMULATOR = import.meta.env.VITE_USE_AUTH_EMULATOR === "1";
if (USE_AUTH_EMULATOR) {
  try { connectAuthEmulator(auth, "http://127.0.0.1:9099"); } catch {}
  try { connectFirestoreEmulator(db, "127.0.0.1", 8080); } catch {}
  try { connectStorageEmulator(storage, "127.0.0.1", 9199); } catch {}
}

/* --------------------------------------------------------------------------
   3) Minimal user bootstrap in Firestore (safe no-op if already exists)
-------------------------------------------------------------------------- */
function initialsFrom(src = "U") {
  return (
      src
          .split(" ")
          .filter(Boolean)
          .map((s) => s[0])
          .join("")
          .slice(0, 2) || "U"
  ).toUpperCase();
}

async function ensureUserDoc(user) {
  try {
    const ref = doc(db, "users", user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const name = user.displayName || (user.email ? user.email.split("@")[0] : "User");
      await setDoc(ref, {
        uid: user.uid,
        name,
        email: user.email || null,
        city: null,
        initials: initialsFrom(name || user.email || "U"),
        createdAt: serverTimestamp(),
      });
    }
  } catch (e) {
    // Do not block login if Firestore write fails
    console.warn("ensureUserDoc failed:", e);
  }
}

/* --------------------------------------------------------------------------
   4) Social sign-in helpers (used by Login/Signup)
-------------------------------------------------------------------------- */
export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const res = await signInWithPopup(auth, provider);
  await ensureUserDoc(res.user);
  return res.user;
}

export async function signInWithFacebook() {
  const provider = new FacebookAuthProvider();
  provider.setCustomParameters({ display: "popup" });
  const res = await signInWithPopup(auth, provider);
  await ensureUserDoc(res.user);
  return res.user;
}

export default app;
