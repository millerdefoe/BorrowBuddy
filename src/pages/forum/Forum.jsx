import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { auth, db, storage } from "../../firebase/firebase";
import {
    addDoc, collection, deleteDoc, doc, getDoc, getDocs,
    onSnapshot, orderBy, query, serverTimestamp, setDoc,
    updateDoc, increment
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

/* -------------------------- helpers & base styles -------------------------- */
function fmtTime(ts) {
    if (!ts?.toDate) return "";
    const diff = (Date.now() - ts.toDate().getTime()) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return ts.toDate().toLocaleString();
}
function initials(name = "User") {
    return (name.trim().split(/\s+/).map(s => s[0]).join("").slice(0, 2) || "U").toUpperCase();
}

const shell   = { maxWidth: 960, margin: "0 auto", padding: "24px 16px" };
const card    = { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, boxShadow: "0 1px 2px rgba(0,0,0,.04)" };
const pad     = { padding: 16 };

// Brand banner + text
const brandBar  = { background: "#fff", color: "#111827", padding: "18px 24px", textAlign: "center", borderBottom: "1px solid #e5e7eb" };
const h1Black   = { margin: 0, fontSize: 42, fontWeight: 800, letterSpacing: "-.02em", color: "#111827" };
const sub       = { margin: "0", textAlign: "center", color: "#374151", lineHeight: 1.6 };

const inp = { padding: 12, border: "1px solid #e5e7eb", borderRadius: 12, background: "#fff", color: "#111827" };
const btn = { padding: "10px 16px", borderRadius: 12, border: "1px solid #0ea5e9", background: "#0ea5e9", color: "#fff", fontWeight: 700, cursor: "pointer" };
const btnGhost = { ...btn, background: "#fff", color: "#111827", borderColor: "#e5e7eb" };
const chip = { padding: "6px 12px", borderRadius: 999, border: "1px solid #e5e7eb", background: "#fff", color: "#111827", cursor: "pointer" };
const chipDanger = { ...chip, borderColor: "crimson", color: "crimson" };
const bodyText = { color: "#111827", lineHeight: 1.6 };

/* ------------------------ notifications: helper write ----------------------- */
async function createNotification({ type, post, commentId = null, recipientId, sender }) {
    try {
        if (!recipientId || !sender?.uid || recipientId === sender.uid) return; // don't notify self
        await addDoc(collection(db, "notifications"), {
            type,                       // "comment" | "reply"
            postId: post.id,
            commentId,
            recipientId,
            senderId: sender.uid,
            senderName: sender.displayName || "User",
            postTitle: post.title || "",
            createdAt: serverTimestamp(),
            read: false,
            readAt: null,
        });
    } catch (e) {
        console.warn("createNotification failed:", e);
    }
}

/* ---------------------------------- page ---------------------------------- */
export default function Forum() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");
    const [sort, setSort] = useState("desc"); // 'desc' | 'asc' | 'likes'

    // Deep-link params like /forum?post=POST_ID&comment=COMMENT_ID
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const initialTarget = useRef({
        postId: params.get("post"),
        commentId: params.get("comment")
    });

    // Composer
    const [form, setForm] = useState({ authorName: "", city: "", title: "", body: "" });
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        const name = auth.currentUser?.displayName || "";
        setForm(f => ({ ...f, authorName: name }));
    }, []);

    const canSubmit = useMemo(
        () => form.authorName.trim() && form.city.trim() && form.title.trim() && form.body.trim(),
        [form]
    );

    // Live posts
    useEffect(() => {
        setLoading(true); setErr("");
        const base = collection(db, "forumPosts");
        const q =
            sort === "likes"
                ? query(base, orderBy("likeCount", "desc"), orderBy("createdAt", "desc"))
                : query(base, orderBy("createdAt", sort === "desc" ? "desc" : "asc"));
        const unsub = onSnapshot(q, snap => {
            setPosts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            setLoading(false);
        }, e => { setErr(e?.message || String(e)); setLoading(false); });
        return () => unsub();
    }, [sort]);

    // Clean the URL AFTER children had a chance to read initialTarget once.
    useEffect(() => {
        if (!loading && (initialTarget.current.postId || initialTarget.current.commentId)) {
            setTimeout(() => navigate("/forum", { replace: true }), 0);
        }
    }, [loading, navigate]);

    async function handleSubmit(e) {
        e.preventDefault(); setErr("");
        const user = auth.currentUser;
        if (!user) { setErr("Please sign in to post."); return; }

        try {
            const docRef = await addDoc(collection(db, "forumPosts"), {
                title: form.title.trim(),
                body: form.body.trim(),
                city: form.city.trim(),
                authorName: form.authorName.trim() || (user.displayName || "User"),
                authorId: user.uid,
                createdAt: serverTimestamp(),
                likeCount: 0,
                imageUrl: null,
            });

            if (file) {
                setUploading(true);
                const storageRef = ref(storage, `forumUploads/${docRef.id}/${file.name}`);
                await uploadBytes(storageRef, file);
                const url = await getDownloadURL(storageRef);
                await updateDoc(docRef, { imageUrl: url });
                setUploading(false);
            }

            setForm(f => ({ ...f, title: "", body: "" }));
            setFile(null);
        } catch (e2) {
            setErr(e2?.message || String(e2));
            setUploading(false);
        }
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

    // Accepts the whole `post` to notify post author
    async function addComment(post, authorNameInput, text, reset) {
        setErr("");
        const user = auth.currentUser;
        if (!user) { setErr("Please sign in to comment."); return; }

        try {
            await addDoc(collection(db, "forumPosts", post.id, "comments"), {
                body: text.trim(),
                authorName: (authorNameInput || user.displayName || "User").trim(),
                authorId: user.uid,
                createdAt: serverTimestamp(),
            });

            await createNotification({
                type: "comment",
                post,
                recipientId: post.authorId,
                sender: user,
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

    return (
        <div style={shell} className="forum">
            {/* HERO */}
            <div style={{ ...card, overflow: "hidden", marginBottom: 16 }}>
                <div style={brandBar}>
                    <h1 style={h1Black}>BorrowBuddy Community Forum</h1>
                </div>
                <div style={{ ...pad, textAlign: "center" }}>
                    <p style={sub}>
                        Can’t find what you want to borrow? Ask the community — someone nearby may have it and be
                        happy to lend. Post your request below and others can like, comment, and reply.
                    </p>
                </div>
            </div>

            {/* COMPOSER */}
            <div style={{ ...card, ...pad, marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 8 }}>
                    <div style={{ fontWeight: 700 }}>Create Post</div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span style={{ fontSize: 14, color: "#6b7280" }}>Sort:</span>
                        <select value={sort} onChange={e => setSort(e.target.value)} style={{ ...inp, padding: 8 }}>
                            <option value="desc">Newest</option>
                            <option value="asc">Oldest</option>
                            <option value="likes">Most liked</option>
                        </select>
                    </div>
                </div>

                <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <input placeholder="Your name" value={form.authorName}
                               onChange={e => setForm(f => ({ ...f, authorName: e.target.value }))} required style={inp} />
                        <input placeholder="City (e.g., Gothenburg)" value={form.city}
                               onChange={e => setForm(f => ({ ...f, city: e.target.value }))} required style={inp} />
                    </div>
                    <input placeholder="Title" value={form.title}
                           onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required style={inp} />
                    <textarea placeholder="What do you want to borrow or ask?"
                              value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
                              rows={4} required style={{ ...inp, resize: "vertical" }} />
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                        {file && <span style={{ fontSize: 12, color: "#6b7280" }}>{file.name}</span>}
                        <div style={{ flex: 1 }} />
                        <button type="button"
                                onClick={() => { setForm(f => ({ ...f, title: "", body: "" })); setFile(null); }}
                                style={btnGhost}>Clear</button>
                        <button type="submit" disabled={!canSubmit || uploading} style={btn}>
                            {uploading ? "Posting…" : "Post"}
                        </button>
                    </div>
                </form>
                {err && <p style={{ color: "crimson", marginTop: 8 }}>{err}</p>}
            </div>

            {/* FEED */}
            {loading && <div style={{ ...card, ...pad }}>Loading posts…</div>}
            {!loading && posts.length === 0 && (<div style={{ ...card, ...pad }}>No posts yet — be the first to ask!</div>)}

            <div style={{ display: "grid", gap: 12 }}>
                {posts.map(post => (
                    <PostCard
                        key={post.id}
                        post={post}
                        autoOpen={post.id === initialTarget.current.postId}
                        targetCommentId={initialTarget.current.commentId || null}
                        onLike={() => toggleLike(post.id)}
                        onDelete={() => deletePost(post)}
                        onAddComment={addComment}
                    />
                ))}
            </div>
        </div>
    );
}

/* ------------------------------ post + thread ------------------------------ */
function PostCard({ post, onLike, onDelete, onAddComment, autoOpen = false, targetCommentId = null }) {
    const [open, setOpen] = useState(false);
    const [comments, setComments] = useState([]);
    const [commentCount, setCommentCount] = useState(null); // ✅ count even when collapsed
    const [adding, setAdding] = useState(false);
    const [authorName, setAuthorName] = useState(auth.currentUser?.displayName || "");
    const [text, setText] = useState("");
    const [flash, setFlash] = useState(false);
    const elRef = useRef(null);

    // Always keep a lightweight live count for the button label
    useEffect(() => {
        const cRef = collection(db, "forumPosts", post.id, "comments");
        const unsub = onSnapshot(cRef, (snap) => setCommentCount(snap.size));
        return () => unsub();
    }, [post.id]);

    // Auto-open + scroll + highlight if deep-linked
    useEffect(() => {
        if (autoOpen) {
            setOpen(true);
            setTimeout(() => {
                elRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 0);
            setFlash(true);
            const t = setTimeout(() => setFlash(false), 2000);
            return () => clearTimeout(t);
        }
    }, [autoOpen]);

    // Load full comments when panel is open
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
        await onAddComment(post, authorName || "User", text, () => setText(""));
        setAdding(false);
    }

    const mine = auth.currentUser && post.authorId === auth.currentUser.uid;
    const commentLabel = open
        ? "Hide comments"
        : commentCount === null
            ? "Comments"
            : `Comments (${commentCount})`;

    return (
        <article
            ref={elRef}
            style={{
                ...card,
                ...pad,
                outline: flash ? "3px solid #93c5fd" : "none",
                transition: "outline .2s ease"
            }}
            id={`post-${post.id}`}
        >
            {/* header */}
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <div style={{ display: "flex", gap: 12 }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: "50%", background: "#e5e7eb",
                        display: "grid", placeItems: "center", fontWeight: 700
                    }}>
                        {initials(post.authorName)}
                    </div>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 16, color: "#111827", lineHeight: 1.2 }}>
                            {post.authorName || "User"}
                        </div>
                        <div style={{ fontSize: 12, color: "#6b7280" }}>
                            {post.city || "—"} · {fmtTime(post.createdAt)}
                        </div>
                    </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={onLike} title="Like" style={chip}>👍 {post.likeCount || 0}</button>
                    {mine && <button onClick={onDelete} title="Delete my post" style={chipDanger}>Delete</button>}
                </div>
            </div>

            {/* body */}
            <h3 style={{ margin: "12px 0 6px", color: "#111827" }}>{post.title}</h3>
            <div style={bodyText}>{post.body}</div>
            {post.imageUrl && (
                <div style={{ marginTop: 12 }}>
                    <img src={post.imageUrl} alt="" style={{ width: "100%", borderRadius: 12, border: "1px solid #e5e7eb" }} loading="lazy" />
                </div>
            )}

            {/* comments toggle */}
            <div style={{ marginTop: 12 }}>
                <button onClick={() => setOpen(v => !v)} style={chip}>
                    {commentLabel}
                </button>
            </div>

            {open && (
                <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
                    {comments.length === 0 && <div style={{ fontSize: 14, color: "#6b7280" }}>No comments yet.</div>}
                    {comments.map(c => (
                        <CommentThread
                            key={c.id}
                            postId={post.id}
                            postTitle={post.title}
                            comment={c}
                            autoOpen={targetCommentId === c.id}
                        />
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
                        <button type="submit" style={btn} disabled={adding}>{adding ? "Posting…" : "Comment"}</button>
                    </form>
                </div>
            )}
        </article>
    );
}

function CommentThread({ postId, postTitle, comment, autoOpen = false }) {
    const [showReplies, setShowReplies] = useState(false);
    const [replies, setReplies] = useState([]);
    const [replyCount, setReplyCount] = useState(null); // ✅ count visible even when collapsed
    const [busy, setBusy] = useState(false);
    const [name, setName] = useState(auth.currentUser?.displayName || "");
    const [text, setText] = useState("");
    const rowRef = useRef(null);

    // Auto-open if deep-linked to this comment
    useEffect(() => {
        if (autoOpen) {
            setShowReplies(true);
            setTimeout(() => rowRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
        }
    }, [autoOpen]);

    // Lightweight live count (so button shows Replies (N) even when collapsed)
    useEffect(() => {
        const rRef = collection(db, "forumPosts", postId, "comments", comment.id, "replies");
        const unsub = onSnapshot(rRef, (snap) => setReplyCount(snap.size));
        return () => unsub();
    }, [postId, comment.id]);

    // Live replies when expanded
    useEffect(() => {
        if (!showReplies) return;
        const q = query(
            collection(db, "forumPosts", postId, "comments", comment.id, "replies"),
            orderBy("createdAt", "asc")
        );
        const unsub = onSnapshot(q, snap => {
            const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            setReplies(rows);
            setReplyCount(rows.length); // keep count in sync
        });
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

        // Notify the comment author about the reply
        await createNotification({
            type: "reply",
            post: { id: postId, title: postTitle || "" },
            commentId: comment.id,
            recipientId: comment.authorId,
            sender: user
        });

        setText(""); setBusy(false);
    }

    const btnLabel = showReplies
        ? "Hide replies"
        : replyCount === null
            ? "Replies"
            : `Replies (${replyCount})`;

    return (
        <div ref={rowRef} style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 10, background: "#fafafa" }}>
            <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 6 }}>
                <b style={{ color: "#111827" }}>{comment.authorName || "User"}</b> · {fmtTime(comment.createdAt)}
            </div>
            <div style={{ marginBottom: 8, color: "#111827" }}>{comment.body}</div>

            <div style={{ display: "flex", gap: 8 }}>
                <button style={chip} onClick={() => setShowReplies(v => !v)}>{btnLabel}</button>
            </div>

            {showReplies && (
                <div style={{ marginTop: 8, display: "grid", gap: 8 }}>
                    {replies.length === 0 && <div style={{ fontSize: 13, color: "#6b7280" }}>No replies yet.</div>}
                    {replies.map(r => (
                        <div key={r.id} style={{ border: "1px dashed #e5e7eb", borderRadius: 8, padding: 8, background: "#fff" }}>
                            <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 4 }}>
                                <b style={{ color: "#111827" }}>{r.authorName || "User"}</b> · {fmtTime(r.createdAt)}
                            </div>
                            <div style={{ color: "#111827" }}>{r.body}</div>
                        </div>
                    ))}

                    <form onSubmit={submitReply} style={{ display: "grid", gap: 6 }}>
                        <input placeholder="Your name (optional)" value={name} onChange={e => setName(e.target.value)} style={inp} />
                        <textarea placeholder="Write a reply…" value={text} onChange={e => setText(e.target.value)} rows={2} required style={{ ...inp, resize: "vertical" }} />
                        <button type="submit" style={btn} disabled={busy}>{busy ? "Posting…" : "Reply"}</button>
                    </form>
                </div>
            )}
        </div>
    );
}
