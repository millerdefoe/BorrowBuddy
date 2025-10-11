// src/models/favourites.js
import { auth } from "./firebase";
import { db } from "./firebase";
import {
  doc, setDoc, deleteDoc, collection, getDocs, serverTimestamp, query, where, documentId
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useMemo, useState } from "react";


const LOCAL_KEY = "bb.favourites";

/* ---------- localStorage helpers for guests ---------- */
function readLocalFavs() {
  try { return new Set(JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]")); }
  catch { return new Set(); }
}
function writeLocalFavs(set) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(Array.from(set)));
}

/* ---------- Firestore helpers for signed-in users ---------- */
async function fetchServerFavIds(uid) {
  const snap = await getDocs(collection(db, "users", uid, "favourites"));
  const ids = new Set();
  snap.forEach(d => ids.add(d.id));
  return ids;
}
async function addServerFav(uid, itemId) {
  await setDoc(doc(db, "users", uid, "favourites", itemId), { createdAt: serverTimestamp() });
}
async function removeServerFav(uid, itemId) {
  await deleteDoc(doc(db, "users", uid, "favourites", itemId));
}

/* ---------- React hook: unified favourites API ---------- */
export function useFavourites(itemId) {
  const [uid, setUid] = useState(auth.currentUser?.uid || null);
  const [ids, setIds] = useState(new Set()); // Set<string> for favourite item IDs
  const [optimistic, setOptimistic] = useState(false); // Track if the item is favourited
  const [loading, setLoading] = useState(true);
  const isSignedIn = !!uid;

  // Keep auth state in sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUid(u?.uid || null);
    });
    return unsub;
  }, []);

  // Load favourites when auth changes or user signs in/out
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      if (isSignedIn) {
        const server = await fetchServerFavIds(uid);
        if (!cancelled) {
          setIds(server);
          // Set the optimistic state based on whether the item is in the favourites
          if (itemId) {
            setOptimistic(server.has(itemId));
          }
        }
      } else {
        if (!cancelled) setIds(readLocalFavs());
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [isSignedIn, uid, itemId]); // Ensure itemId is passed as dependency

  const isFaved = (itemId) => ids.has(itemId);

  // Optimistic toggle with rollback on error
  const onHeartClick = async (itemId) => {
    const next = new Set(ids);
    const wasFaved = next.has(itemId);
    if (wasFaved) next.delete(itemId); else next.add(itemId);
    setIds(next); // Optimistically update the state

    // Update optimistic state immediately
    setOptimistic(!wasFaved);

    try {
      if (isSignedIn) {
        if (wasFaved) await removeServerFav(uid, itemId);
        else await addServerFav(uid, itemId);
      } else {
        // For guests, update localStorage
        writeLocalFavs(next);
      }
    } catch (e) {
      // Rollback on error
      const rollback = new Set(next);
      if (wasFaved) rollback.add(itemId); else rollback.delete(itemId);
      setIds(rollback);
      setOptimistic(wasFaved); // Rollback optimistic state
      throw e;
    }
  };

  return {
    ids, isFaved, onHeartClick, optimistic, loading, isSignedIn,
  };
}



export async function fetchItemsByIds(idInput) {
  const ids = Array.isArray(idInput) ? idInput : Array.from(idInput || []);
  if (ids.length === 0) return [];

  const results = [];
  for (let i = 0; i < ids.length; i += 10) {
    const chunk = ids.slice(i, i + 10);
    const q = query(collection(db, "items"), where(documentId(), "in", chunk));
    const snap = await getDocs(q);
    snap.forEach(d => results.push({ id: d.id, ...d.data() }));
  }
  return results;
}