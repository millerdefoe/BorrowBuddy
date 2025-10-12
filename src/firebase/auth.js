// src/firebase/auth.js
import { auth, db } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc, getDoc } from "firebase/firestore";

/** Helpers */
const normalizeEmail = (e) => (e || "").trim().toLowerCase();
const safeName = (name, email) => (name && name.trim()) || (email || "").split("@")[0];

const initialsFrom = (nameOrEmail) =>
  (nameOrEmail || "")
    .replace(/@.*/, "")        // drop email domain if present
    .split(/\s+/)              // split on whitespace
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** Sign up: create auth user, set displayName, create user doc */
export async function signUp(name, email, password) {
  const cleanEmail = normalizeEmail(email);
  const cleanName = (name || "").trim();

  const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);

  if (cleanName) {
    // Only set displayName if we actually have a non-empty name
    await updateProfile(cred.user, { displayName: cleanName });
  }

  const userRef = doc(db, "users", cred.user.uid);
  const nameToUse = safeName(cleanName || cred.user.displayName, cleanEmail);

  await setDoc(
    userRef,
    {
      uid: cred.user.uid,
      name: nameToUse,
      email: cleanEmail,
      city: null,
      initials: initialsFrom(nameToUse),
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    },
    { merge: true }
  );

  return cred.user;
}

/** Sign in: ensure user doc exists, update lastLoginAt */
export async function signIn(email, password) {
  const cleanEmail = normalizeEmail(email);
  const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);

  const ref = doc(db, "users", cred.user.uid);
  const snap = await getDoc(ref);

  const nameToUse = safeName(cred.user.displayName, cleanEmail);

  if (!snap.exists()) {
    // First login: create profile doc
    await setDoc(ref, {
      uid: cred.user.uid,
      name: nameToUse,
      email: cleanEmail,
      city: null,
      initials: initialsFrom(nameToUse),
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });
  } else {
    // Existing profile: just stamp last login (don’t overwrite other fields)
    await setDoc(ref, { lastLoginAt: serverTimestamp() }, { merge: true });
  }

  return cred.user;
}

/** Password reset */
export function resetPassword(email) {
  return sendPasswordResetEmail(auth, normalizeEmail(email));
}

/** Logout */
export function logout() {
  return signOut(auth);
}
