import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, signInWithGoogle, signInWithFacebook } from "../firebase/firebase.js";
import { signIn } from "../firebase/auth.js";
import GoogleLogo from "../assets/Google.png";
import FacebookLogo from "../assets/Facebook.png";
import Logo from "../components/Logo.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Button } from "@/components/ui/button.jsx";
import { toast } from "sonner";

/* Scoped CSS (spacing + tidy Show button + blue link) */
const LOCAL_CSS = `
.login-surface {
  --bb-bg: #ffffff;
  --bb-text: #111827;
  --bb-line: #e5e7eb;
  --bb-card: #ffffff;
  --bb-primary: #93c5fd;
}
.login-page {
  min-height: 100vh;
  background: var(--bb-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 8vh 16px 16px;
  gap: 12px;
}
.login-brand { display: flex; align-items: center; gap: 10px; }
.login-card {
  width: min(500px, 100%);
  background: var(--bb-card);
  border: 1px solid var(--bb-line);
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(0,0,0,.06), 0 12px 32px rgba(0,0,0,.06);
  padding: 24px;
}
/* White controls like the forum */
.login .inp {
  background: #fff !important;
  color: #111827 !important;
  border: 1px solid #e5e7eb !important;
  border-radius: 12px !important;
  padding: 10px 14px !important;
}
/* field spacing */
.login .field { display: grid; gap: 8px; }
/* Password row (input + Show button) */
.login .pwd-row { display: flex; gap: 8px; align-items: center; }
.login .pwd-toggle {
  background: #fff;
  color: #111827;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 0 14px;
  height: 42px;
  font-weight: 600;
  cursor: pointer;
}
.login .btn {
  background: #fff;
  color: #111827;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 10px 14px;
  font-weight: 600;
  cursor: pointer;
}
.login .btn:disabled { opacity: .7; cursor: not-allowed; }
.login .btn--primary {
  background: var(--bb-primary);
  border-color: var(--bb-primary);
  color: #111827;
}
.login .btn-social {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
}
/* Muted text + blue link */
.login .muted { color: #9ca3af; }
.login .link { color: #2563eb; text-decoration: none; }
.login .link:hover { text-decoration: underline; }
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

export default function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  const canSubmit = email.trim() && pw.length >= 6 && !loading;

  const msg = (code, fallback) => {
    switch (code) {
      case "auth/invalid-email": return "Please enter a valid email address.";
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found": return "Incorrect email or password.";
      case "auth/user-disabled": return "This account has been disabled.";
      case "auth/too-many-requests": return "Too many attempts. Try again later.";
      case "auth/network-request-failed": return "Network error. Check your connection.";
      default: return fallback || "Something went wrong. Try again.";
    }
  };

  async function handleEmailLogin(e) {
    e.preventDefault();
    setErr("");
    if (!canSubmit) return;
    try {
      setLoading(true);
      await signIn(email.trim(), pw);   // centralized bootstrap + lastLoginAt
      navigate("/home");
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
      await signInWithGoogle();
      navigate("/home");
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
      await signInWithFacebook();
      navigate("/home");
    } catch (e) {
      const m = msg(e.code, e.message);
      setErr(m);
      toast.error(m);
    } finally {
      setLoading(false);
    }
  }

  const sep = { border: 0, borderTop: "1px solid #e5e7eb", margin: "16px 0" };
  const brandText = { fontWeight: 800, fontSize: 24, letterSpacing: "-.02em", color: "#111827" };

  return (
    <div className="login login-surface">
      <style>{LOCAL_CSS}</style>

      <div className="login-page">
        <div className="login-brand">
          <Logo className="bb-logo" />
          <div style={brandText}>BorrowBuddy</div>
        </div>

        <div className="login-card">
          <h2 style={{ margin: "4px 0 16px", textAlign: "center", fontSize: 20, color: "#111827" }}>
            Sign in
          </h2>

          {err && <div style={{ color: "crimson", fontSize: 14, marginBottom: 8 }}>{err}</div>}

          <form onSubmit={handleEmailLogin} style={{ display: "grid", gap: 12, width: "100%" }}>
            <div className="field">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                className="inp"
                placeholder="you@example.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="field">
              <Label htmlFor="password">Password</Label>
              <div className="pwd-row">
                <Input
                  id="password"
                  className="inp"
                  placeholder="••••••••"
                  type={show ? "text" : "password"}
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  autoComplete="current-password"
                  required
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="pwd-toggle"
                  aria-pressed={show}
                >
                  {show ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="btn btn--primary"
              disabled={!canSubmit}
              title={!canSubmit ? "Enter email + 6+ char password" : "Sign in"}
            >
              {loading ? "Signing in…" : "Sign in"}
            </Button>

            {/* left: signup  |  right: forgot password */}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: 14
            }}>
              <div>
                <span className="muted">New here?</span>{" "}
                <Link to="/signup" className="link">Create an account</Link>
              </div>
              <Link
                to="/reset-password"
                className="btn"
                style={{ padding: "6px 10px" }}
              >
                Forgot password?
              </Link>
            </div>
          </form>

          <hr style={sep} />

          {/* Social providers */}
          <div style={{ display: "grid", gap: 10, width: "100%" }}>
            <button onClick={handleGoogle} className="btn btn-social" disabled={loading}>
              {GoogleLogo ? <img src={GoogleLogo} alt="" width="18" height="18" /> : null}
              Continue with Google
            </button>
            <button onClick={handleFacebook} className="btn btn-social" disabled={loading}>
              {FacebookLogo ? <img src={FacebookLogo} alt="" width="18" height="18" /> : null}
              Continue with Facebook
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
