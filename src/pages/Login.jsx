import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../firebase/firebase.js";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

export default function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  const canSubmit = email.trim() && pw.length >= 6 && agree && !loading;

  const friendlyError = (code, message) => {
    switch (code) {
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/user-disabled":
        return "This account has been disabled.";
      case "auth/user-not-found":
      case "auth/wrong-password":
        return "Incorrect email or password.";
      case "auth/too-many-requests":
        return "Too many attempts. Please try again later.";
      default:
        return message || "Failed to sign in.";
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setErr("");
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pw);

      const ref = doc(db, "users", cred.user.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          uid: cred.user.uid,
          name: cred.user.displayName || email.split("@")[0],
          email: email.trim(),
          city: null,
          createdAt: serverTimestamp(),
        });
      }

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
        <h2 style={{ textAlign: "center", marginTop: 0 }}>Sign in</h2>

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
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                id="password"
                type={show ? "text" : "password"}
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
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
            {loading ? "Logging in…" : "Login"}
          </button>
        </form>

        <div
          style={{
            marginTop: 16,
            display: "flex",
            justifyContent: "space-between",
            fontSize: 14,
            gap: 12,
          }}
        >
          <a href="#">Need help signing in?</a>
          <a href="#" onClick={(e) => e.preventDefault()}>
            Forgot password
          </a>
        </div>

        <div
          style={{
            marginTop: 24,
            textAlign: "center",
            color: "#888",
            fontSize: 14,
          }}
        >
          New to BorrowBuddy?
        </div>

        <Link
          to="/signup"
          style={{
            display: "inline-block",
            marginTop: 12,
            textDecoration: "none",
            borderRadius: 8,
            border: "1px solid currentColor",
            padding: "0.6em 1.2em",
          }}
          aria-label="Create an account"
        >
          Create an account
        </Link>
      </div>
    </div>
  );
}

