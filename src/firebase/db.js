// src/firebase/db.js
import { db, storage } from "./firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  Timestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

/* -----------------------------------------------------------------------------
   USER LOCATION FUNCTIONS
----------------------------------------------------------------------------- */

// Save user's city (manual entry)
export async function updateUserCity(uid, city) {
  await setDoc(doc(db, "users", uid), { city }, { merge: true });
}

// Internal: Geolocation promise wrapper
function getCurrentPosition(options) {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator))
      return reject(new Error("Geolocation not supported"));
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
    { merge: true },
  );
}

// Clear device-location preference
export async function clearUserGeo(uid) {
  await setDoc(
    doc(db, "users", uid),
    { useDeviceLocation: false },
    { merge: true },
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

/* -----------------------------------------------------------------------------
   ITEM FUNCTIONS
----------------------------------------------------------------------------- */

// Create a new item (multi-image upload to Storage; keeps a single `photoUrl` for compatibility)
export async function createItem(ownerId, input) {
  const imageFiles = input.images || [];
  const photoUrls = [];

  // Upload images (if any)
  for (const file of imageFiles) {
    const storageRef = ref(
      storage,
      `items/${ownerId}/${Date.now()}_${file.name}`,
    );
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    photoUrls.push(url);
  }

  // Placeholder if none uploaded
  if (photoUrls.length === 0) {
    photoUrls.push(
      input.photoUrl || "https://via.placeholder.com/400x300?text=BorrowBuddy",
    );
  }

  const payload = {
    ownerId,
    ownerEmail: input.ownerEmail || null,
    title: (input.title || "").trim(),
    shortDescription: (input.shortDescription || "").trim(),
    category: input.category || "",
    condition: input.condition || "",
    photoUrls, // new multi-image field
    photoUrl: photoUrls[0], // backward-compatible single image
    city: input.city || "",
    address: input.address || "",
    location: {
      lat: input.lat ?? null,
      lng: input.lng ?? null,
    },
    status: "Available",
    isFree: true,
    createdAt: serverTimestamp(),
    price: input.price ? parseFloat(input.price) : 0,
    favouritesCount: 0,
  };

  await addDoc(collection(db, "items"), payload);
}

// Fetch items by city (only "Available", newest first)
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

/* -----------------------------------------------------------------------------
   BORROW REQUEST FUNCTIONS
   NOTE: Your Firestore Rules require startDate & endDate to be timestamps.
----------------------------------------------------------------------------- */

function toTimestamp(value) {
  if (!value) return null;
  if (value instanceof Timestamp) return value;
  if (value instanceof Date) return Timestamp.fromDate(value);
  // ISO string or millis
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : Timestamp.fromDate(d);
}

// Create a borrow request (must include startDate & endDate to satisfy rules)
export async function createBorrowRequest(borrowerId, params) {
  const startDate = toTimestamp(params.startDate);
  const endDate = toTimestamp(params.endDate);

  if (!startDate || !endDate) {
    throw new Error(
      "createBorrowRequest: startDate and endDate are required (Date, ISO string, or Firestore Timestamp).",
    );
  }

  const payload = {
    itemId: params.itemId,
    borrowerId,
    borrowerEmail: params.borrowerEmail || null,
    ownerId: params.ownerId,
    note: params.note || "",
    startDate,
    endDate,
    status: "Pending",
    createdAt: serverTimestamp(),
    price: params.price ? parseFloat(input.price) : 0,
    favouritesCount: 0,
    category: params.category || "",
    condition: params.condition || "",
  };

  await addDoc(collection(db, "borrowRequests"), payload);
}

// Fetch all requests made by a borrower (enrich with item photo/address/location)
export async function getBorrowRequestsByBorrower(borrowerId) {
  const q = query(
    collection(db, "borrowRequests"),
    where("borrowerId", "==", borrowerId),
  );
  const snap = await getDocs(q);

  const requests = await Promise.all(
    snap.docs.map(async (d) => {
      const data = d.data();
      let itemData = {};

      try {
        const itemDoc = await getDoc(doc(db, "items", data.itemId));
        if (itemDoc.exists()) itemData = itemDoc.data();
      } catch (err) {
        console.error("Error fetching item data:", err);
      }

      return {
        id: d.id,
        ...data,
        photoUrls: itemData.photoUrls || [],
        address: itemData.address || "",
        location: itemData.location || null,
      };
    }),
  );

  return requests;
}

// Fetch all requests for items owned by a lender
export async function getBorrowRequestsByOwner(ownerId) {
  const q = query(
    collection(db, "borrowRequests"),
    where("ownerId", "==", ownerId),
    orderBy("createdAt", "desc"),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Owner updates status (Accept / Deny). Extra fields (e.g., message) are allowed; Rules keep core fields unchanged.
export async function updateBorrowRequestStatus(
  requestId,
  status,
  extraData = {},
) {
  const ref = doc(db, "borrowRequests", requestId);
  await updateDoc(ref, {
    status,
    ...extraData, // e.g., { ownerNote: "Pick up Saturday" }
    updatedAt: serverTimestamp(),
  });
}
