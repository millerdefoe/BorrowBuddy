import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { auth } from "../firebase/firebase.js";

export default function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const canSubmit = email.trim() && pw.length >= 6 && agree && !loading;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), pw);
      toast.success("Signed in");
      navigate("/browse");
    } catch (err) {
      toast.error(err.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="container">
        <div className="card">
          <h2 className="card-title" style={{ textAlign: "center" }}>Sign in</h2>

          <form className="form" onSubmit={onSubmit}>
            <div className="form-group">
              <label>Email or mobile phone number</label>
              <input
                  className="form-input"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="username"
                  required
              />
            </div>

            <div className="form-group">
              <label>Your password</label>
              <div style={{ position: "relative" }}>
                <input
                    className="form-input"
                    type={show ? "text" : "password"}
                    value={pw}
                    onChange={(e) => setPw(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                />
                <button
                    type="button"
                    className="link-ghost"
                    onClick={() => setShow((s) => !s)}
                    style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)" }}
                    aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* agree checkbox */}
            <div className="form-checkbox" style={{ marginTop: 6 }}>
              <label>
                <input
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                />
                I agree to the <a href="#">Terms of use</a> &{" "}
                <a href="#">Privacy Policy</a>.
              </label>
            </div>

            <button className="form-button" type="submit" disabled={!canSubmit}>
              {loading ? "Logging in…" : "Login"}
            </button>
          </form>

          {/* helper links row (optional) */}
          <div className="row-between" style={{ marginTop: 16, fontSize: 14, gap: 16 }}>
            <a className="link" href="#">Other issue with sign in</a>
            <a className="link" href="#">Forget your password</a>
          </div>

          {/* divider + big CTA */}
          <div className="form-divider" style={{ marginTop: 28 }}>
            New to our community
          </div>
          <Link to="/signup" className="form-button outline" style={{ marginTop: 16, textAlign: "center" }}>
            Create an account
          </Link>

          <ToastContainer position="top-center" />
        </div>
      </div>
  );
}
