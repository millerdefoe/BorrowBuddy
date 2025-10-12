// src/pages/Signup.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo.jsx";
import { toast } from "sonner";

import { signUp } from "../firebase/auth.js";
import { signInWithGoogle, signInWithFacebook, db } from "../firebase/firebase.js";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

import GoogleLogo from "../assets/Google.png";
import FacebookLogo from "../assets/Facebook.png";

/* Scoped CSS */
const LOCAL_CSS = `
.signup-surface {
  --bb-bg: #ffffff;
  --bb-text: #111827;
  --bb-line: #e5e7eb;
  --bb-card: #ffffff;
  --bb-primary: #93c5fd; /* light blue */
}
.signup-page {
  min-height: 100vh;
  background: var(--bb-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 8vh 16px 16px;
  gap: 12px;
}
.signup-brand { display: flex; align-items: center; gap: 10px; }
.signup-card {
  width: min(500px, 100%);
  background: var(--bb-card);
  border: 1px solid var(--bb-line);
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(0,0,0,.06), 0 12px 32px rgba(0,0,0,.06);
  padding: 24px;
}

/* White controls */
.signup .inp {
  background: #fff !important;
  color: #111827 !important;
  border: 1px solid #e5e7eb !important;
  border-radius: 12px !important;
  padding: 10px 14px !important;
}
.signup .field { display: grid; gap: 8px; }

/* Buttons */
.signup .btn {
  background: #fff;
  color: #111827;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 10px 14px;
  font-weight: 600;
  cursor: pointer;
}
.signup .btn:disabled { opacity: .7; cursor: not-allowed; }
.signup .btn--primary {
  background: var(--bb-primary);
  border-color: var(--bb-primary);
  color: #111827;
}
.signup .btn-social {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
}

/* Password row like Login */
.signup .pwd-row { display: flex; gap: 8px; align-items: center; }
.signup .pwd-toggle {
  background: #fff;
  color: #111827;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 0 14px;
  height: 42px;
  font-weight: 600;
  cursor: pointer;
}

/* Terms row + muted text */
.signup .terms-row { display: flex; gap: 10px; align-items: center; font-size: 14px; color: #111827; }

.signup .muted { color: #9ca3af; }
.signup .link { color: #2563eb; text-decoration: none; }
.signup .link:hover { text-decoration: underline; }

/* Logo fallback */
.bb-logo {
  width: 42px; height: 42px;
  display: grid; place-items: center;
  border-radius: 10px;
  background: #16a34a;
  color: #f8fafc;
  padding: 6px;
}
`;

export default function Signup() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  const canSubmit = name.trim() && city.trim() && email.trim() && pw.length >= 6 && agree && !loading;

  const msg = (code, fallback) => {
    switch (code) {
      case "auth/invalid-email": return "Please enter a valid email address.";
      case "auth/email-already-in-use": return "There’s already an account with this email.";
      case "auth/weak-password": return "Password should be at least 6 characters.";
      case "auth/network-request-failed": return "Network error. Check your connection.";
      default: return fallback || "Something went wrong. Try again.";
    }
  };

  async function handleEmailSignup(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setErr("");
    try {
      setLoading(true);
      const user = await signUp(name.trim(), email.trim(), pw);
      const extras = { city: city.trim(), acceptedTermsAt: serverTimestamp() };
      await setDoc(doc(db, "users", user.uid), extras, { merge: true });
      toast.success("Account created");
      navigate("/profile/edit", { replace: true });
    } catch (e) {
      const m = msg(e.code, e.message);
      setErr(m);
      toast.error(m);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setErr("");
    try {
      setLoading(true);
      const user = await signInWithGoogle();
      const extras = {};
      if (city.trim()) extras.city = city.trim();
      if (agree) extras.acceptedTermsAt = serverTimestamp();
      if (Object.keys(extras).length) await setDoc(doc(db, "users", user.uid), extras, { merge: true });
      toast.success("Account created");
      navigate("/profile/edit", { replace: true });
    } catch (e) {
      const m = msg(e.code, e.message);
      setErr(m);
      toast.error(m);
    } finally {
      setLoading(false);
    }
  }

  async function handleFacebook() {
    setErr("");
    try {
      setLoading(true);
      const user = await signInWithFacebook();
      const extras = {};
      if (city.trim()) extras.city = city.trim();
      if (agree) extras.acceptedTermsAt = serverTimestamp();
      if (Object.keys(extras).length) await setDoc(doc(db, "users", user.uid), extras, { merge: true });
      toast.success("Account created");
      navigate("/profile/edit", { replace: true });
    } catch (e) {
      const m = msg(e.code, e.message);
      setErr(m);
      toast.error(m);
    } finally {
      setLoading(false);
    }
  }

  const brandText = { fontWeight: 800, fontSize: 24, letterSpacing: "-.02em", color: "#111827" };
  const sep = { border: 0, borderTop: "1px solid #e5e7eb", margin: "16px 0" };

  return (
    <div className="signup signup-surface">
      <style>{LOCAL_CSS}</style>

      <div className="signup-page">
        <div className="signup-brand">
          <Logo className="bb-logo" />
          <div style={brandText}>BorrowBuddy</div>
        </div>

        <div className="signup-card">
          <h2 style={{ margin: "4px 0 16px", textAlign: "center", fontSize: 20, color: "#111827" }}>
            Create account
          </h2>

          {err && <div style={{ color: "crimson", fontSize: 14, marginBottom: 8 }}>{err}</div>}

          <form onSubmit={handleEmailSignup} style={{ display: "grid", gap: 12, width: "100%" }}>
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input id="name" className="inp" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
            </div>

            <div className="field">
              <label htmlFor="city">City</label>
              <input id="city" className="inp" placeholder="City (e.g., Gothenburg)" value={city} onChange={(e) => setCity(e.target.value)} required />
            </div>

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" className="inp" placeholder="you@example.com" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </div>

            <div className="field">
              <label htmlFor="password">Create password</label>
              <div className="pwd-row">
                <input id="password" className="inp" placeholder="••••••••" type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" minLength={6} required style={{ flex: 1 }} />
                <button type="button" onClick={() => setShow((s) => !s)} className="pwd-toggle" aria-pressed={show}>
                  {show ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <label htmlFor="agree" className="terms-row">
              <input id="agree" type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} required />
              <span>
                I agree to the <Link to="/terms">terms of use</Link> and <Link to="/privacy">privacy policy</Link>.
              </span>
            </label>

            <button type="submit" className="btn btn--primary" disabled={!canSubmit}>
              {loading ? "Creating account…" : "Create account"}
            </button>

            <div style={{ fontSize: 14 }}>
              <span className="muted">Already have an account?</span>{" "}
              <Link to="/login" className="link">Log in</Link>
            </div>
          </form>

          <hr style={sep} />

          <div style={{ display: "grid", gap: 10, width: "100%" }}>
            <button onClick={handleGoogle} className="btn btn-social" disabled={loading}>
              {GoogleLogo && <img src={GoogleLogo} alt="" width={18} height={18} loading="lazy" decoding="async" />}
              Continue with Google
            </button>
            <button onClick={handleFacebook} className="btn btn-social" disabled={loading}>
              {FacebookLogo && <img src={FacebookLogo} alt="" width={18} height={18} loading="lazy" decoding="async" />}
              Continue with Facebook
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
