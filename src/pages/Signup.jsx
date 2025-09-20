import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, db } from "../firebase/firebase.js";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  const canSubmit =
    name.trim() && email.trim() && pw.length >= 6 && agree && !loading;

  const friendlyError = (code, message) => {
    switch (code) {
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/email-already-in-use":
        return "This email is already registered.";
      case "auth/weak-password":
        return "Password is too weak (min 6 characters).";
      default:
        return message || "Failed to sign up.";
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setErr("");
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), pw);
      await updateProfile(cred.user, { displayName: name.trim() });

      //  Create Firestore user document
      await setDoc(doc(db, "users", cred.user.uid), {
        uid: cred.user.uid,
        name: name.trim(),
        email: email.trim(),
        city: null,
        createdAt: serverTimestamp(),
      });

      navigate("/browse");
    } catch (e) {
      setErr(friendlyError(e?.code, e?.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "0 auto", width: "100%" }}>
      <div className="card" style={{ textAlign: "left" }}>
        <h2 style={{ textAlign: "center", marginTop: 0 }}>Create account</h2>

        {err && (
          <div
            role="alert"
            style={{
              padding: "0.75rem 1rem",
              border: "1px solid #c62828",
              background: "rgba(198,40,40,0.1)",
              borderRadius: 8,
              marginBottom: 12,
              fontSize: 14,
            }}
          >
            {err}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label htmlFor="name" style={{ display: "block", marginBottom: 6 }}>
              Full name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
              style={{
                width: "100%",
                padding: "0.6rem 0.75rem",
                borderRadius: 8,
                border: "1px solid #ccc",
                background: "transparent",
                color: "inherit",
              }}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label
              htmlFor="email"
              style={{ display: "block", marginBottom: 6 }}
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="username"
              required
              style={{
                width: "100%",
                padding: "0.6rem 0.75rem",
                borderRadius: 8,
                border: "1px solid #ccc",
                background: "transparent",
                color: "inherit",
              }}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label
              htmlFor="password"
              style={{ display: "block", marginBottom: 6 }}
            >
              Create password
            </label>
            <div style={{ position: "relative" }}>
              <input
                id="password"
                type={show ? "text" : "password"}
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
                required
                minLength={6}
                style={{
                  width: "100%",
                  padding: "0.6rem 2.75rem 0.6rem 0.75rem",
                  borderRadius: 8,
                  border: "1px solid #ccc",
                  background: "transparent",
                  color: "inherit",
                }}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                style={{
                  position: "absolute",
                  right: 6,
                  top: "50%",
                  transform: "translateY(-50%)",
                  borderRadius: 8,
                  border: "1px solid transparent",
                  padding: "0.35em 0.6em",
                  fontSize: 12,
                  background: "transparent",
                  cursor: "pointer",
                }}
              >
                {show ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div style={{ margin: "6px 0 14px 0", fontSize: 14 }}>
            <label style={{ cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                style={{ marginRight: 8 }}
              />
              I agree to the <a href="#">Terms of Use</a> &{" "}
              <a href="#">Privacy Policy</a>.
            </label>
          </div>

          <button type="submit" disabled={!canSubmit}>
            {loading ? "Creating…" : "Create account"}
          </button>
        </form>

        <div style={{ marginTop: 16, fontSize: 14 }}>
          Already have an account?{" "}
          <Link to="/login" style={{ fontWeight: 600 }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
