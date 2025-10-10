import { db } from "./firebase";
import {
    collection, addDoc, serverTimestamp, query, where, orderBy, getDocs, doc, setDoc
} from "firebase/firestore";

// Save user's city
export async function updateUserCity(uid, city) {
    await setDoc(doc(db, "users", uid), { city }, { merge: true });
}

// Create an item
export async function createItem(ownerId, input) {
    const placeholder = input.photoUrl || "https://via.placeholder.com/400x300?text=BorrowBuddy";
    const payload = {
        ownerId,
        title: input.title.trim(),
        shortDescription: input.shortDescription.trim(),
        category: input.category || "General",
        photoUrl: placeholder,
        city: input.city,
        status: "Available",
        isFree: true,
        createdAt: serverTimestamp()
    };
    await addDoc(collection(db, "items"), payload);
}

// Browse items
export async function getItemsByCity(city) {
    const itemsRef = collection(db, "items");
    const q = city
        ? query(itemsRef, where("city", "==", city), where("status", "==", "Available"), orderBy("createdAt", "desc"))
        : query(itemsRef, where("status", "==", "Available"), orderBy("createdAt", "desc"));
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
        createdAt: serverTimestamp()
    };
    await addDoc(collection(db, "borrowRequests"), payload);
}