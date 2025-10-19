// src/firebase/firebase.js
import { initializeApp } from "firebase/app";
import {
  getAuth,
  browserLocalPersistence,
  setPersistence,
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
-------------------------------------------------------------------------- */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/* --------------------------------------------------------------------------
   2) Initialize core SDKs
-------------------------------------------------------------------------- */
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

/* Persist auth session (so login survives reloads) */
try {
  // returns a Promise; no need to await here
  setPersistence(auth, browserLocalPersistence);
} catch { /* ignore if already set */ }

/* --------------------------------------------------------------------------
   3) Emulator toggle
   Use emulators if:
     - VITE_USE_AUTH_EMULATOR === "1", or
     - dev mode AND VITE_USE_AUTH_EMULATOR !== "0"
-------------------------------------------------------------------------- */
const FLAG = import.meta.env.VITE_USE_AUTH_EMULATOR;
const DEV = !!import.meta.env.DEV;
const USE_EMULATORS = FLAG === "1" || (DEV && FLAG !== "0");

if (USE_EMULATORS) {
  try { connectAuthEmulator(auth, "http://127.0.0.1:9099"); } catch {}
  try { connectFirestoreEmulator(db, "127.0.0.1", 8080); } catch {}
  // try { connectStorageEmulator(storage, "127.0.0.1", 9199); } catch {}
}

/* --------------------------------------------------------------------------
   4) Minimal user bootstrap (safe no-op if doc exists)
-------------------------------------------------------------------------- */
function initialsFrom(src = "U") {
  return (
    (src || "U")
      .replace(/@.*/, "")        // drop email domain if present
      .split(/\s+/)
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
   5) Social sign-in helpers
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
