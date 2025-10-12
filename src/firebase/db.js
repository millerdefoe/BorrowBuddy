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
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

// -----------------------------------------------------------------------------
// USER LOCATION FUNCTIONS
// -----------------------------------------------------------------------------

// Save user's city
export async function updateUserCity(uid, city) {
  await setDoc(doc(db, "users", uid), { city }, { merge: true });
}

// Get user's city using Geolocation API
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

// Clear device-location preference (keep city/manual flow)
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

// -----------------------------------------------------------------------------
// ITEM FUNCTIONS
// -----------------------------------------------------------------------------

// Create a new item (with image uploads)
export async function createItem(ownerId, input) {
  const imageFiles = input.images || [];
  const photoUrls = [];

  // Upload images to Firebase Storage
  for (const file of imageFiles) {
    const storageRef = ref(
      storage,
      `items/${ownerId}/${Date.now()}_${file.name}`,
    );
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    photoUrls.push(url);
  }

  // If no uploaded images, use placeholder
  if (photoUrls.length === 0) {
    photoUrls.push("https://via.placeholder.com/400x300?text=BorrowBuddy");
  }

  const payload = {
    ownerId,
    ownerEmail: input.ownerEmail,
    title: input.title.trim(),
    shortDescription: input.shortDescription.trim(),
    category: input.category || "General",
    photoUrls,
    city: input.city || "",
    address: input.address || "",
    location: {
      lat: input.lat || null,
      lng: input.lng || null,
    },
    status: "Available",
    isFree: true,
    createdAt: serverTimestamp(),
    price: input.price ? parseFloat(input.price) : 0,
    favouritesCount: 0,
  };

  await addDoc(collection(db, "items"), payload);
}

// Fetch items by city (for browsing)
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

// -----------------------------------------------------------------------------
// BORROW REQUEST FUNCTIONS
// -----------------------------------------------------------------------------

// Create a borrow request
export async function createBorrowRequest(borrowerId, params) {
  const payload = {
    itemId: params.itemId,
    borrowerId,
    borrowerEmail: params.borrowerEmail,
    ownerId: params.ownerId,
    note: params.note || "",
    status: "Pending",
    createdAt: serverTimestamp(),
  };
  await addDoc(collection(db, "borrowRequests"), payload);
}

// Fetch all requests made by a borrower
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

      // Fetch linked item to get its extra info (photos + address + location)
      try {
        const itemDoc = await getDoc(doc(db, "items", data.itemId));
        if (itemDoc.exists()) {
          itemData = itemDoc.data();
        }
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

// Update request status (Accept / Deny)
export async function updateBorrowRequestStatus(
  requestId,
  status,
  extraData = {},
) {
  const ref = doc(db, "borrowRequests", requestId);
  await updateDoc(ref, {
    status,
    ...extraData,
    updatedAt: serverTimestamp(),
  });
}
