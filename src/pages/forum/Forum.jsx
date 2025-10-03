// src/pages/forum/Forum.jsx
import { useEffect, useMemo, useState } from "react";
import { auth, db } from "../../firebase/firebase";
import {
    addDoc, collection, deleteDoc, doc, getDoc, getDocs,
    onSnapshot, orderBy, query, serverTimestamp, setDoc,
    updateDoc, increment
} from "firebase/firestore";

function fmtTime(ts) {
    if (!ts?.toDate) return "";
    const diff = (Date.now() - ts.toDate().getTime()) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
    return ts.toDate().toLocaleString();
}

const inp = {
    padding: 10, border: "1px solid var(--bb-line,#e5e7eb)", borderRadius: 10, background: "white", color: "#213547"
};
const btn = {
    padding: "10px 14px", borderRadius: 10, border: "1px solid var(--bb-line,#e5e7eb)", background: "white",
    color: "#213547", fontWeight: 600, cursor: "pointer"
};
const chip = { padding: "6px 10px", borderRadius: 999, border: "1px solid var(--bb-line,#e5e7eb)", background: "white", color: "#213547", cursor: "pointer" };
const chipDanger = { ...chip, borderColor: "crimson", color: "crimson" };
const bodyText = { color: "#e5e7eb", lineHeight: 1.6 };

// how far down the Ask card sits when sticky
const ASK_STICKY_TOP = 200;      // increase to push further down
const ASK_MARGIN_TOP = 32;       // margin when there ARE posts
const ASK_EMPTY_MARGIN_TOP = 64; // margin when there are NO posts

export default function Forum() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");
    const [sort, setSort] = useState("desc");

    const [form, setForm] = useState({ authorName: "", city: "", title: "", body: "" });

    useEffect(() => {
        const name = auth.currentUser?.displayName || "";
        setForm(f => ({ ...f, authorName: name }));
    }, []);

    const canSubmit = useMemo(
        () => form.authorName.trim() && form.city.trim() && form.title.trim() && form.body.trim(),
        [form]
    );

    useEffect(() => {
        setLoading(true); setErr("");
        const q = query(collection(db, "forumPosts"), orderBy("createdAt", sort === "desc" ? "desc" : "asc"));
        const unsub = onSnapshot(q, snap => {
            setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            setLoading(false);
        }, e => { setErr(e?.message || String(e)); setLoading(false); });
        return () => unsub();
    }, [sort]);

    async function handleSubmit(e) {
        e.preventDefault(); setErr("");
        const user = auth.currentUser;
        if (!user) { setErr("Please sign in to post."); return; }

        try {
            await addDoc(collection(db, "forumPosts"), {
                title: form.title.trim(),
                body: form.body.trim(),
                city: form.city.trim(),
                authorName: form.authorName.trim() || (user.displayName || "User"),
                authorId: user.uid,
                createdAt: serverTimestamp(),
                likeCount: 0,
            });
            setForm(f => ({ ...f, title: "", body: "" }));
        } catch (e2) { setErr(e2?.message || String(e2)); }
    }

    async function toggleLike(postId) {
        setErr("");
        const user = auth.currentUser;
        if (!user) { setErr("Please sign in to like."); return; }
        try {
            const likeRef = doc(db, "forumPosts", postId, "likes", user.uid);
            const exists = (await getDoc(likeRef)).exists();
            if (exists) {
                await deleteDoc(likeRef);
                await updateDoc(doc(db, "forumPosts", postId), { likeCount: increment(-1) });
            } else {
                await setDoc(likeRef, { createdAt: serverTimestamp() });
                await updateDoc(doc(db, "forumPosts", postId), { likeCount: increment(1) });
            }
        } catch (e) { setErr(e?.message || String(e)); }
    }

    async function addComment(postId, authorNameInput, text, reset) {
        setErr("");
        const user = auth.currentUser;
        if (!user) { setErr("Please sign in to comment."); return; }
        try {
            await addDoc(collection(db, "forumPosts", postId, "comments"), {
                body: text.trim(),
                authorName: (authorNameInput || user.displayName || "User").trim(),
                authorId: user.uid,
                createdAt: serverTimestamp(),
            });
            reset();
        } catch (e) { setErr(e?.message || String(e)); }
    }

    async function deletePost(post) {
        setErr("");
        const user = auth.currentUser;
        if (!user) { setErr("Please sign in."); return; }
        if (post.authorId !== user.uid) { setErr("You can only delete your own post."); return; }

        try {
            const commentsSnap = await getDocs(collection(db, "forumPosts", post.id, "comments"));
            const likesSnap = await getDocs(collection(db, "forumPosts", post.id, "likes"));
            const replyDeletes = [];
            for (const c of commentsSnap.docs) {
                const rSnap = await getDocs(collection(db, "forumPosts", post.id, "comments", c.id, "replies"));
                replyDeletes.push(...rSnap.docs.map(d => deleteDoc(d.ref)));
            }
            await Promise.all(replyDeletes);
            await Promise.all([
                ...commentsSnap.docs.map(d => deleteDoc(d.ref)),
                ...likesSnap.docs.map(d => deleteDoc(d.ref)),
            ]);
            await deleteDoc(doc(db, "forumPosts", post.id));
        } catch (e) { setErr(e?.message || String(e)); }
    }

    const empty = !loading && posts.length === 0;

    return (
        <div
            className="forum"
            style={{
                display: "grid",
                gridTemplateColumns: "minmax(320px, 760px) 360px",
                gap: 24,
                padding: 16,
                justifyContent: "center"
            }}
        >
            {/* LEFT: posts */}
            <section>
                <header style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
                    <h2 style={{ margin: 0 }}>Forum</h2>
                    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
                        <label style={{ fontSize: 14, opacity: .8 }}>Sort:</label>
                        <select value={sort} onChange={e => setSort(e.target.value)} style={{ ...inp, padding: 6 }}>
                            <option value="desc">Newest</option>
                            <option value="asc">Oldest</option>
                        </select>
                    </div>
                </header>

                {err && <p style={{ color: "crimson" }}>{err}</p>}
                {loading && <p style={bodyText}>Loading posts…</p>}
                {empty && <p style={bodyText}>No posts yet. Use “Ask in forum” →</p>}

                <div style={{ display: "grid", gap: 12 }}>
                    {posts.map(post => (
                        <PostCard
                            key={post.id}
                            post={post}
                            onLike={() => toggleLike(post.id)}
                            onDelete={() => deletePost(post)}
                            onAddComment={addComment}
                        />
                    ))}
                </div>
            </section>

            {/* RIGHT: Ask in forum */}
            <aside>
                <div
                    style={{
                        position: empty ? "static" : "sticky",
                        top: empty ? undefined : ASK_STICKY_TOP,
                        marginTop: empty ? ASK_EMPTY_MARGIN_TOP : ASK_MARGIN_TOP,
                        border: "1px solid var(--bb-line,#e5e7eb)",
                        borderRadius: 12,
                        padding: 16,
                        background: "var(--bb-card,#fff)"
                    }}
                >
                    {/* force dark heading here so it's not white */}
                    <h3 style={{ marginTop: 0, color: "#111827" }}>Ask in forum</h3>
                    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8 }}>
                        <input
                            placeholder="Your name"
                            value={form.authorName}
                            onChange={e => setForm(f => ({ ...f, authorName: e.target.value }))}
                            required
                            style={inp}
                        />
                        <input
                            placeholder="City (e.g., Gothenburg)"
                            value={form.city}
                            onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                            required
                            style={inp}
                        />
                        <input
                            placeholder="Title"
                            value={form.title}
                            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                            required
                            style={inp}
                        />
                        <textarea
                            placeholder="What do you want to post?"
                            value={form.body}
                            onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                            required
                            rows={5}
                            style={{ ...inp, resize: "vertical" }}
                        />
                        <button type="submit" disabled={!canSubmit} style={btn}>Submit</button>
                    </form>
                </div>
            </aside>
        </div>
    );
}

function PostCard({ post, onLike, onDelete, onAddComment }) {
    const [open, setOpen] = useState(false);
    const [comments, setComments] = useState([]);
    const [adding, setAdding] = useState(false);
    const [authorName, setAuthorName] = useState(auth.currentUser?.displayName || "");
    const [text, setText] = useState("");

    useEffect(() => {
        if (!open) return;
        const q = query(collection(db, "forumPosts", post.id, "comments"), orderBy("createdAt", "asc"));
        const unsub = onSnapshot(q, snap => setComments(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
        return () => unsub();
    }, [open, post.id]);

    async function submitComment(e) {
        e.preventDefault();
        if (!text.trim()) return;
        setAdding(true);
        await onAddComment(post.id, authorName || "User", text, () => setText(""));
        setAdding(false);
    }

    const mine = auth.currentUser && post.authorId === auth.currentUser.uid;

    return (
        <article style={{ border: "1px solid var(--bb-line,#e5e7eb)", borderRadius: 12, padding: 16, background: "rgba(255,255,255,.04)" }}>
            <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                <div>
                    <h4 style={{ margin: "0 0 4px" }}>{post.title}</h4>
                    <div style={{ fontSize: 12, opacity: .8 }}>
                        by <b>{post.authorName || "User"}</b> · {post.city || "—"} · {fmtTime(post.createdAt)}
                    </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={onLike} title="Like" style={chip}>👍 {post.likeCount || 0}</button>
                    {mine && <button onClick={onDelete} title="Delete my post" style={chipDanger}>Delete</button>}
                </div>
            </header>

            <p style={{ marginTop: 12, whiteSpace: "pre-line", ...bodyText }}>{post.body}</p>

            <div style={{ marginTop: 8 }}>
                <button onClick={() => setOpen(v => !v)} style={chip}>
                    {open ? "Hide comments" : `Comments (${comments.length})`}
                </button>
            </div>

            {open && (
                <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
                    {comments.length === 0 && <div style={{ fontSize: 14, opacity: .8 }}>No comments yet.</div>}
                    {comments.map(c => (
                        <CommentThread key={c.id} postId={post.id} comment={c} />
                    ))}

                    <form onSubmit={submitComment} style={{ display: "grid", gap: 6, marginTop: 4 }}>
                        <input
                            placeholder="Your name (optional)"
                            value={authorName}
                            onChange={e => setAuthorName(e.target.value)}
                            style={inp}
                        />
                        <textarea
                            placeholder="Write a comment…"
                            value={text}
                            onChange={e => setText(e.target.value)}
                            rows={3}
                            required
                            style={{ ...inp, resize: "vertical" }}
                        />
                        <button type="submit" style={btn} disabled={adding}>{adding ? "Posting…" : "Post comment"}</button>
                    </form>
                </div>
            )}
        </article>
    );
}

function CommentThread({ postId, comment }) {
    const [showReplies, setShowReplies] = useState(false);
    const [replies, setReplies] = useState([]);
    const [busy, setBusy] = useState(false);
    const [name, setName] = useState(auth.currentUser?.displayName || "");
    const [text, setText] = useState("");

    useEffect(() => {
        if (!showReplies) return;
        const q = query(
            collection(db, "forumPosts", postId, "comments", comment.id, "replies"),
            orderBy("createdAt", "asc")
        );
        const unsub = onSnapshot(q, snap => setReplies(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
        return () => unsub();
    }, [showReplies, postId, comment.id]);

    async function submitReply(e) {
        e.preventDefault();
        if (!text.trim()) return;
        setBusy(true);
        const user = auth.currentUser;
        await addDoc(collection(db, "forumPosts", postId, "comments", comment.id, "replies"), {
            body: text.trim(),
            authorName: (name || user?.displayName || "User").trim(),
            authorId: user?.uid,
            createdAt: serverTimestamp(),
        });
        setText("");
        setBusy(false);
    }

    return (
        <div style={{ border: "1px solid var(--bb-line,#e5e7eb)", borderRadius: 10, padding: 10, background: "rgba(255,255,255,.03)" }}>
            <div style={{ fontSize: 12, opacity: .8, marginBottom: 6 }}>
                <b>{comment.authorName || "User"}</b> · {fmtTime(comment.createdAt)}
            </div>
            <div style={{ marginBottom: 8, ...bodyText }}>{comment.body}</div>

            <div style={{ display: "flex", gap: 8 }}>
                <button style={chip} onClick={() => setShowReplies(v => !v)}>
                    {showReplies ? "Hide replies" : `Reply (${replies.length})`}
                </button>
            </div>

            {showReplies && (
                <div style={{ marginTop: 8, display: "grid", gap: 8 }}>
                    {replies.length === 0 && <div style={{ fontSize: 13, opacity: .8 }}>No replies yet.</div>}
                    {replies.map(r => (
                        <div key={r.id} style={{ border: "1px dashed var(--bb-line,#e5e7eb)", borderRadius: 8, padding: 8 }}>
                            <div style={{ fontSize: 12, opacity: .8, marginBottom: 4 }}>
                                <b>{r.authorName || "User"}</b> · {fmtTime(r.createdAt)}
                            </div>
                            <div style={bodyText}>{r.body}</div>
                        </div>
                    ))}

                    <form onSubmit={submitReply} style={{ display: "grid", gap: 6 }}>
                        <input placeholder="Your name (optional)" value={name} onChange={e => setName(e.target.value)} style={inp} />
                        <textarea placeholder="Write a reply…" value={text} onChange={e => setText(e.target.value)} rows={2} required style={{ ...inp, resize: "vertical" }} />
                        <button type="submit" style={btn} disabled={busy}>{busy ? "Posting…" : "Post reply"}</button>
                    </form>
                </div>
            )}
        </div>
    );
}


