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
export function useFavourites() {
  const [uid, setUid] = useState(auth.currentUser?.uid || null);
  const [ids, setIds] = useState(new Set());      // Set<string>
  const [loading, setLoading] = useState(true);
  const isSignedIn = !!uid;

  // keep auth in sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUid(u?.uid || null);
    });
    return unsub;
  }, []);

  // load favourites when auth changes
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      if (isSignedIn) {
        const server = await fetchServerFavIds(uid);
        if (!cancelled) setIds(server);
      } else {
        if (!cancelled) setIds(readLocalFavs());
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [isSignedIn, uid]);

  const isFaved = (itemId) => ids.has(itemId);

  // optimistic toggle with rollback on error
  const toggle = async (itemId) => {
    const next = new Set(ids);
    const wasFaved = next.has(itemId);
    if (wasFaved) next.delete(itemId); else next.add(itemId);
    setIds(next); // optimistic

    try {
      if (isSignedIn) {
        if (wasFaved) await removeServerFav(uid, itemId);
        else await addServerFav(uid, itemId);
      } else {
        // guest
        writeLocalFavs(next);
      }
    } catch (e) {
      // rollback on error
      const rollback = new Set(next);
      if (wasFaved) rollback.add(itemId); else rollback.delete(itemId);
      setIds(rollback);
      throw e;
    }
  };

  // convenience actions
  const add = async (itemId) => { if (!ids.has(itemId)) await toggle(itemId); };
  const remove = async (itemId) => { if (ids.has(itemId)) await toggle(itemId); };

  return {
    ids, isFaved, add, remove, toggle, loading, isSignedIn,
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