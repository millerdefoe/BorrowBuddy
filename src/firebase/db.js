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

/* ------------------------ User location ------------------------ */
export async function updateUserCity(uid, city) {
  await setDoc(doc(db, "users", uid), { city }, { merge: true });
}

function getCurrentPosition(options) {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("Geolocation not supported"));
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}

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

export async function clearUserGeo(uid) {
  await setDoc(doc(db, "users", uid), { useDeviceLocation: false }, { merge: true });
}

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

/* ----------------------------- Items ----------------------------- */
export async function createItem(ownerId, input) {
  const photoUrls = [];

  if (Array.isArray(input.images) && input.images.length) {
    for (const file of input.images) {
      const storageRef = ref(storage, `items/${ownerId}/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      photoUrls.push(url);
    }
  }

  if (photoUrls.length === 0) {
    const single = input.photoUrl?.trim();
    photoUrls.push(single || "https://via.placeholder.com/400x300?text=BorrowBuddy");
  }

  const payload = {
    ownerId,
    ownerEmail: input.ownerEmail,
    title: input.title.trim(),
    shortDescription: input.shortDescription.trim(),
    category: input.category || "General",
    photoUrls,
    city: input.city,
    status: "Available",
    isFree: true,
    createdAt: serverTimestamp(),
  };

  await addDoc(collection(db, "items"), payload);
}

export async function getItemsByCity(city) {
  const itemsRef = collection(db, "items");
  const q = city
    ? query(
        itemsRef,
        where("city", "==", city),
        where("status", "==", "Available"),
        orderBy("createdAt", "desc")
      )
    : query(
        itemsRef,
        where("status", "==", "Available"),
        orderBy("createdAt", "desc")
      );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/* ----------------------- Borrow requests ------------------------ */
export async function createBorrowRequest(borrowerId, params) {
  const payload = {
    itemId: params.itemId,
    borrowerId,
    borrowerEmail: params.borrowerEmail,
    ownerId: params.ownerId,
    startDate: params.startDate,
    endDate: params.endDate,
    note: params.note || "",
    status: "Pending",
    createdAt: serverTimestamp(),
  };
  await addDoc(collection(db, "borrowRequests"), payload);
}

export async function getBorrowRequestsByBorrower(borrowerId) {
  const q = query(collection(db, "borrowRequests"), where("borrowerId", "==", borrowerId));
  const snap = await getDocs(q);

  const requests = await Promise.all(
    snap.docs.map(async (d) => {
      const data = d.data();
      let itemPhotoUrls = [];
      try {
        const itemDoc = await getDoc(doc(db, "items", data.itemId));
        if (itemDoc.exists()) itemPhotoUrls = itemDoc.data().photoUrls || [];
      } catch (err) {
        console.error("Error fetching item photos:", err);
      }
      return { id: d.id, ...data, photoUrls: itemPhotoUrls };
    })
  );

  return requests;
}

export async function getBorrowRequestsByOwner(ownerId) {
  const q = query(
    collection(db, "borrowRequests"),
    where("ownerId", "==", ownerId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateBorrowRequestStatus(requestId, status, extraData = {}) {
  const ref = doc(db, "borrowRequests", requestId);
  await updateDoc(ref, {
    status,
    ...extraData,
    updatedAt: serverTimestamp(),
  });
}
