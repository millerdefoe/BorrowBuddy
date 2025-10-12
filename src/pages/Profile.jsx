// src/pages/Profile.jsx — EDIT form (Save -> /home)
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db, storage } from "../firebase/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import Logo from "../components/Logo.jsx";

const CSS = `
.profile-surface {
  --bb-bg:#fff; --bb-text:#111827; --bb-line:#e5e7eb; --bb-card:#fff; --bb-primary:#93c5fd;
  --control-h: 48px;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica, Arial;
}
.profile-page { min-height:100vh; background:var(--bb-bg); display:flex; flex-direction:column; align-items:center; padding:8vh 16px 24px; gap:12px; }
.profile-brand { display:flex; align-items:center; gap:10px; }
.profile-card { width:min(720px,100%); background:var(--bb-card); border:1px solid #e5e7eb; border-radius:14px; padding:24px;
  box-shadow:0 1px 2px rgba(0,0,0,.06), 0 12px 32px rgba(0,0,0,.06); }

.profile h2{ margin:4px 0 16px; text-align:center; color:#111827; font-size:22px; font-weight:800; letter-spacing:-.01em; }
.profile .row{ display:grid; gap:12px; }
.profile .grid-2{ display:grid; gap:12px; grid-template-columns:1fr 1fr; }

/* Inputs */
.profile .inp{
  background:#fff; color:#111827; border:1px solid var(--bb-line);
  border-radius:12px; padding:12px; min-height:var(--control-h); outline:none;
}
.profile .inp:focus{ border-color:#cbd5e1; box-shadow:0 0 0 3px rgba(148,163,184,.25); }

/* Avatar + picker */
.profile .avatar-line { display:flex; align-items:center; gap:18px; }
.profile .avatar-wrap{
  width:120px; height:120px; border-radius:50%; overflow:hidden;
  border:1px solid #e5e7eb; background:#f3f4f6; display:grid; place-items:center;
  color:#111827; font-weight:800; flex:0 0 120px;
}
.profile .avatar{ width:100%; height:100%; object-fit:cover; display:block; }

.profile .picker{ display:flex; align-items:center; gap:12px; min-height:var(--control-h); }
.profile .hidden-input{ position:absolute; left:-9999px; width:1px; height:1px; opacity:0; }
.profile .btn-choose{
  background:#fff; color:#111827; border:1.5px solid #111827;
  border-radius:10px; padding:8px 14px; font-weight:500; cursor:pointer;
}
.profile .btn-choose:hover{ background:#f8fafc; }
.profile .file-name{ color:#111827; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

/* Buttons */
.profile .btn{ background:#fff; color:#111827; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:600; cursor:pointer; }
.profile .btn--primary{ background:var(--bb-primary); border-color:var(--bb-primary); }
.profile .actions{ display:flex; gap:12px; justify-content:flex-end; margin-top:4px; }

.bb-logo{ width:42px; height:42px; display:grid; place-items:center; border-radius:10px; background:#16a34a; color:#f8fafc; padding:6px; }
`;

function initials(name = "User") {
  return (name.trim().split(/\s+/).map(s => s[0]).join("").slice(0,2) || "U").toUpperCase();
}

export default function Profile() {
  const u = auth.currentUser;
  const uid = u?.uid;
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const [name, setName] = useState(u?.displayName || "");
  const [email] = useState(u?.email || "");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [postcode, setPostcode] = useState("");
  const [birth, setBirth] = useState("");
  const [photoURL, setPhotoURL] = useState(u?.photoURL || "");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(photoURL || "");
  const fileName = file?.name || "";

  const isNewish = useMemo(
    () => !city && !phone && !street && !birth && !postcode,
    [city, phone, street, birth, postcode]
  );

  // local preview
  useEffect(() => {
    if (!file) { setPreview(photoURL || ""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, photoURL]);

  // load Firestore user
  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!uid) { setLoading(false); return; }
      try {
        const snap = await getDoc(doc(db, "users", uid));
        if (snap.exists() && !ignore) {
          const d = snap.data();
          setCity(d.city || "");
          setPhone(d.phone || "");
          setStreet(d.addressStreet || "");
          setPostcode(d.postcode || "");
          setBirth(d.birthDate || "");
          setPhotoURL(d.photoURL || u?.photoURL || "");
          if (!name) setName(d.displayName || d.name || u?.displayName || "");
        }
      } catch (e) {
        setErr(e.message || String(e));
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [uid]);

  async function onSave(e) {
    e.preventDefault();
    if (!uid || saving) return;

    setErr("");
    setSaving(true);
    try {
      // 1) Upload avatar if chosen
      let url = photoURL;
      if (file) {
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
        const storageRef = ref(storage, `users/${uid}/avatar.${ext}`);
        await uploadBytes(storageRef, file);
        url = await getDownloadURL(storageRef);
      }

      // 2) Write Firestore + update Auth IN PARALLEL
      const firestoreWrite = setDoc(
        doc(db, "users", uid),
        {
          uid,
          displayName: name.trim() || null,
          city: city.trim() || null,
          phone: phone.trim() || null,
          addressStreet: street.trim() || null,
          postcode: postcode.trim() || null,
          birthDate: birth || null,
          photoURL: url || null,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      const authUpdate = updateProfile(auth.currentUser, {
        displayName: name.trim() || null,
        photoURL: url || null,
      });

      await Promise.all([firestoreWrite, authUpdate]);


      navigate("/home", { replace: true });
    } catch (e) {
      setErr(e.message || String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="profile profile-surface">
      <style>{CSS}</style>

      <div className="profile-page">
        <div className="profile-brand">
          <Logo className="bb-logo" />
          <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: "-.02em", color: "#111827" }}>
            BorrowBuddy
          </div>
        </div>

        <div className="profile-card">
          <h2>{isNewish ? "Complete your profile" : "Your profile"}</h2>

          {err && <div style={{ color: "crimson", fontSize: 14, marginBottom: 8 }}>{err}</div>}

          {loading ? (
            <div>Loading…</div>
          ) : (
            <form className="row" onSubmit={onSave}>
              {/* Avatar + file picker */}
              <div className="avatar-line">
                <div className="avatar-wrap">
                  {preview ? <img src={preview} alt="" className="avatar" /> : <div>{initials(name || email)}</div>}
                </div>

                <div className="picker">
                  <input
                    ref={fileInputRef}
                    id="avatar-input"
                    type="file"
                    accept="image/*"
                    className="hidden-input"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                  <button
                    type="button"
                    className="btn-choose"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Choose image"
                  >
                    Choose image
                  </button>
                  <div className="file-name">{fileName || "No file chosen"}</div>
                </div>
              </div>

              {/* Name + City */}
              <div className="grid-2">
                <input className="inp" placeholder="Arwa Khaddour" value={name} onChange={e=>setName(e.target.value)} />
                <input className="inp" placeholder="Göteborg" value={city} onChange={e=>setCity(e.target.value)} />
              </div>

              {/* Phone + Birth */}
              <div className="grid-2">
                <input className="inp" placeholder="Phone number" value={phone} onChange={e=>setPhone(e.target.value)} />
                <input className="inp" type="date" placeholder="yyyy-mm-dd" value={birth} onChange={e=>setBirth(e.target.value)} />
              </div>

              {/* Email (read-only) */}
              <input className="inp" value={email} readOnly title="Email (from your account)" />

              {/* Street + Postcode */}
              <div className="grid-2">
                <input className="inp" placeholder="Street address" value={street} onChange={e=>setStreet(e.target.value)} />
                <input className="inp" placeholder="Postcode" value={postcode} onChange={e=>setPostcode(e.target.value)} />
              </div>

              {/* Actions */}
              <div className="actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() => navigate("/home", { replace: true })}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary" disabled={saving}>
                  {saving ? "Saving…" : "Save profile"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
