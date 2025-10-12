// src/pages/ProfileView.jsx  (READ-ONLY view)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { auth, db } from "../firebase/firebase";
import { doc, getDoc } from "firebase/firestore";
import Navbar from "@/src/components/Navbar";

const CSS = `
.view-surface {
  --bb-bg:#fff; --bb-text:#111827; --bb-line:#e5e7eb; --bb-card:#fff; --bb-primary:#93c5fd;
}
.view-page { min-height:100vh; background:var(--bb-bg); display:flex; flex-direction:column; align-items:center; padding:8vh 16px 24px; gap:12px; }
.view-card { width:min(720px,100%); background:var(--bb-card); border:1px solid var(--bb-line); border-radius:14px; padding:24px;
  box-shadow:0 1px 2px rgba(0,0,0,.06), 0 12px 32px rgba(0,0,0,.06); }
.view h2{ margin:4px 0 16px; text-align:center; color:#111827; font-size:20px; }
.row { display:grid; gap:12px; }
.grid-2 { display:grid; gap:12px; grid-template-columns:1fr 1fr; }
.label { font-size:12px; color:#6b7280; }
.value { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:10px 12px; color:#111827; }
.avatar-wrap{ width:96px; height:96px; border-radius:50%; overflow:hidden; border:1px solid #e5e7eb; background:#f3f4f6; display:grid; place-items:center; }
.avatar{ width:100%; height:100%; object-fit:cover; display:block; }
.btn{ background:#fff; color:#111827; border:1px solid #e5e7eb; border-radius:12px; padding:10px 14px; font-weight:600; cursor:pointer; }
.btn--primary{ background:#93c5fd; border-color:#93c5fd; }
`;

export default function ProfileView() {
  const u = auth.currentUser;
  const uid = u?.uid;
  const [data, setData] = useState(null);

  useEffect(() => {
    let ignore = false;
    (async () => {
      if (!uid) return;
      const snap = await getDoc(doc(db, "users", uid));
      if (!ignore) setData({ ...(snap.data() || {}), email: u?.email || "" });
    })();
    return () => { ignore = true; };
  }, [uid]);

  const display = (v) => (v ? String(v) : "—");

  return (
    <div className="view view-surface">
      <Navbar />
      <style>{CSS}</style>

      <div className="view-page">
        <div className="view-card">
          <h2>My profile</h2>

          {!data ? (
            <div>Loading…</div>
          ) : (
            <div className="row">

              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div className="avatar-wrap">
                  {data.photoURL
                    ? <img src={data.photoURL} alt="" className="avatar" />
                    : <div style={{ fontWeight: 800, color: "#111827" }}>
                      {(data.displayName || "U").slice(0, 2).toUpperCase()}
                    </div>}
                </div>
                <div style={{ fontWeight: 800, fontSize: 18, color: "#111827" }}>
                  {display(data.displayName)}
                </div>
              </div>

              {/* Email / Phone */}
              <div className="grid-2">
                <div>
                  <div className="label">Email</div>
                  <div className="value">{display(data.email)}</div>
                </div>
                <div>
                  <div className="label">Phone</div>
                  <div className="value">{display(data.phone)}</div>
                </div>
              </div>

              {/* Birth date / City (City stays framed here) */}
              <div className="grid-2">
                <div>
                  <div className="label">Birth date</div>
                  <div className="value">{display(data.birthDate)}</div>
                </div>
                <div>
                  <div className="label">City</div>
                  <div className="value">{display(data.city)}</div>
                </div>
              </div>

              {/* Address / Postcode */}
              <div className="grid-2">
                <div>
                  <div className="label">Street address</div>
                  <div className="value">{display(data.addressStreet)}</div>
                </div>
                <div>
                  <div className="label">Postcode</div>
                  <div className="value">{display(data.postcode)}</div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <Link to="/profile/edit" className="btn btn--primary">Edit</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
