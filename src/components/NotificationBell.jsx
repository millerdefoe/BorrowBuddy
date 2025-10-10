// src/components/NotificationBell.jsx
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase/firebase";
import {
    collection, onSnapshot, orderBy, query, where,
    updateDoc, doc, serverTimestamp
} from "firebase/firestore";

export default function NotificationBell() {
    const [user, setUser] = useState(null);
    const [ready, setReady] = useState(false);
    const [unread, setUnread] = useState([]);
    const [open, setOpen] = useState(false);
    const nav = useNavigate();
    const wrapRef = useRef(null);

    // Auth
    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (u) => { setUser(u); setReady(true); });
        return () => unsub();
    }, []);

    // Unread notifications
    useEffect(() => {
        if (!user) { setUnread([]); return; }
        const q = query(
            collection(db, "notifications"),
            where("recipientId", "==", user.uid),
            where("read", "==", false),
            orderBy("createdAt", "desc")
        );
        const unsub = onSnapshot(q, (snap) =>
            setUnread(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        );
        return () => unsub();
    }, [user?.uid]);

    // Close dropdown when clicking outside / Esc
    useEffect(() => {
        function onDocClick(e) {
            if (!wrapRef.current) return;
            if (!wrapRef.current.contains(e.target)) setOpen(false);
        }
        function onKey(e) { if (e.key === "Escape") setOpen(false); }
        document.addEventListener("click", onDocClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("click", onDocClick);
            document.removeEventListener("keydown", onKey);
        };
    }, []);

    if (!ready || !user) return null;

    const count = unread.length;

    async function markAllRead() {
        if (!count) return;
        await Promise.all(
            unread.map((n) =>
                updateDoc(doc(db, "notifications", n.id), {
                    read: true, readAt: serverTimestamp(),
                })
            )
        );
        setOpen(false);
    }

    async function goToNotification(n) {
        await updateDoc(doc(db, "notifications", n.id), {
            read: true, readAt: serverTimestamp(),
        });
        setOpen(false);
        const params = new URLSearchParams();
        params.set("post", n.postId);
        if (n.commentId) params.set("comment", n.commentId);
        nav(`/forum?${params.toString()}`);
    }

    return (
        <div ref={wrapRef} style={{ position: "relative", marginLeft: 8 }}>
            <button
                title="Notifications"
                onClick={() => setOpen(v => !v)}
                style={{
                    position: "relative",
                    padding: "10px 14px",
                    borderRadius: 999,
                    border: "1px solid #e5e7eb",
                    background: "#fff",
                    cursor: "pointer",
                    fontSize: 18
                }}
                aria-haspopup="menu"
                aria-expanded={open}
            >
                🔔
                {count > 0 && (
                    <span
                        aria-label={`${count} unread notifications`}
                        style={{
                            position: "absolute",
                            top: -6, right: -6,
                            minWidth: 18, height: 18,
                            padding: "0 6px",
                            borderRadius: 999,
                            background: "#ef4444",
                            color: "#fff",
                            fontSize: 12,
                            fontWeight: 800,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            lineHeight: 1
                        }}
                    >
            {count}
          </span>
                )}
            </button>

            {open && (
                <div
                    role="menu"
                    style={{
                        position: "absolute",
                        right: 0,
                        marginTop: 8,
                        width: 360,
                        background: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: 12,
                        boxShadow: "0 2px 12px rgba(0,0,0,.12)",
                        padding: 8,
                        zIndex: 100
                    }}
                >
                    {count === 0 && (
                        <div style={{ padding: 10, color: "#6b7280" }}>No new notifications</div>
                    )}

                    {unread.map((n) => {
                        const title =
                            n.type === "comment"
                                ? `${n.senderName || "Someone"} has replied your post`
                                : `${n.senderName || "Someone"} has replied your comment`;
                        return (
                            <button
                                key={n.id}
                                onClick={() => goToNotification(n)}
                                role="menuitem"
                                style={{
                                    width: "100%",
                                    display: "block",
                                    textAlign: "left",
                                    border: "1px solid #f3f4f6",
                                    borderRadius: 10,
                                    padding: 10,
                                    background: "#fff",
                                    marginBottom: 6,
                                    cursor: "pointer",
                                    // ensure text inside is dark, so inherited button color can't hide it
                                    color: "#111827"
                                }}
                            >
                                {/* Title line – force dark color so it can't be white-on-white */}
                                <div style={{ fontWeight: 700, fontSize: 14, color: "#111827" }}>
                                    {title}
                                </div>
                                {/* Subtitle (post title) */}
                                <div style={{ fontSize: 13, color: "#374151" }}>
                                    “{n.postTitle || "your post"}”
                                </div>
                            </button>
                        );
                    })}

                    {count > 0 && (
                        <button
                            onClick={markAllRead}
                            style={{
                                marginTop: 6, width: "100%", padding: "10px 12px",
                                borderRadius: 10, border: "1px solid #0ea5e9",
                                background: "#0ea5e9", color: "#fff", fontWeight: 700
                            }}
                        >
                            Mark all as read
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
