import { db } from "./firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  setDoc,
} from "firebase/firestore";

// Save user's city
export async function updateUserCity(uid, city) {
  await setDoc(doc(db, "users", uid), { city }, { merge: true });
}

// Get user's city using Geolocation API
function getCurrentPosition(options) {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("Geolocation not supported"));
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

// Save device coordinates to user profile
export async function updateUserGeo(uid, { lat, lng, radiusKm = 5 }) {
  await setDoc(
    doc(db, "users", uid),
    {
      geo: { lat, lng, radiusKm, source: "browser" },
      useDeviceLocation: true,
      geoUpdatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

// Clear device-location preference (keep city/manual flow)
export async function clearUserGeo(uid) {
  await setDoc(
    doc(db, "users", uid),
    { useDeviceLocation: false },
    { merge: true }
  );
}

// One-shot: capture from browser and save to profile
export async function captureAndSaveUserGeo(uid, radiusKm = 5) {
  const pos = await getCurrentPosition({
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0,
  });
  const { latitude: lat, longitude: lng } = pos.coords;
  await updateUserGeo(uid, { lat, lng, radiusKm });
  return { lat, lng };
}

// Create an item
export async function createItem(ownerId, input) {
  const placeholder =
    input.photoUrl || "https://via.placeholder.com/400x300?text=BorrowBuddy";
  const payload = {
    ownerId,
    title: input.title.trim(),
    shortDescription: input.shortDescription.trim(),
    category: input.category || "General",
    photoUrl: placeholder,
    city: input.city,
    status: "Available",
    isFree: true,
    createdAt: serverTimestamp(),
  };
  await addDoc(collection(db, "items"), payload);
}

// Browse items
export async function getItemsByCity(city) {
  const itemsRef = collection(db, "items");
  const q = city
    ? query(
        itemsRef,
        where("city", "==", city),
        where("status", "==", "Available"),
        orderBy("createdAt", "desc"),
      )
    : query(
        itemsRef,
        where("status", "==", "Available"),
        orderBy("createdAt", "desc"),
      );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Create borrow request
export async function createBorrowRequest(borrowerId, params) {
  const payload = {
    itemId: params.itemId,
    borrowerId,
    ownerId: params.ownerId,
    startDate: params.startDate,
    endDate: params.endDate,
    note: params.note || "",
    status: "Pending",
    createdAt: serverTimestamp(),
  };
  await addDoc(collection(db, "borrowRequests"), payload);
}
