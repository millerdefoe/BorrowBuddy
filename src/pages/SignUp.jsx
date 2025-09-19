import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { auth } from "../firebase/firebase.js";

export default function Signup() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const canSubmit =
      fullName.trim() && email.trim() && pw.length >= 6 && agree && !loading;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), pw);
      await updateProfile(cred.user, { displayName: fullName.trim() });
      toast.success("Account created");
      navigate("/browse");
    } catch (err) {
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="container">
        <div className="card">
          <h2 className="card-title" style={{ textAlign: "center" }}>
            Create account
          </h2>

          <form className="form" onSubmit={onSubmit}>
            <div className="form-group">
              <label>Full name</label>
              <input
                  className="form-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ada Lovelace"
                  required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                  className="form-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
              />
            </div>

            <div className="form-group">
              <label>Create password</label>
              <input
                  className="form-input"
                  type="password"
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  placeholder="Min 6 characters"
                  autoComplete="new-password"
                  required
              />
            </div>

            {/* agree checkbox + legal line (same style as login) */}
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
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          {/* divider + big CTA back to login to mirror the design */}
          <div className="form-divider" style={{ marginTop: 28 }}>
            Already a member
          </div>
          <Link to="/login" className="form-button outline" style={{ marginTop: 16, textAlign: "center" }}>
            Sign in
          </Link>

          <ToastContainer position="top-center" />
        </div>
      </div>
  );
}
