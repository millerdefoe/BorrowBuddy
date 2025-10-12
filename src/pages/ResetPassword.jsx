import { useState } from "react";
import { Link } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase/firebase.js";
import Logo from "../components/Logo.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Button } from "@/components/ui/button.jsx";
import { toast } from "sonner";

/* Scoped CSS — mirrors the Login page */
const LOCAL_CSS = `
.reset-surface {
  --bb-bg: #ffffff;
  --bb-text: #111827;
  --bb-line: #e5e7eb;
  --bb-card: #ffffff;
  --bb-primary: #93c5fd;
}

.reset-page {
  min-height: 100vh;
  background: var(--bb-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 8vh 16px 16px;
  gap: 12px;
}

.reset-brand { display: flex; align-items: center; gap: 10px; }

.reset-card {
  width: min(500px, 100%);
  background: var(--bb-card);
  border: 1px solid var(--bb-line);
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(0,0,0,.06), 0 12px 32px rgba(0,0,0,.06);
  padding: 24px;
}

/* White controls like the forum */
.reset .inp {
  background: #fff !important;
  color: #111827 !important;
  border: 1px solid #e5e7eb !important;
  border-radius: 12px !important;
  padding: 10px 14px !important;
}

.reset .btn {
  background: #fff;
  color: #111827;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 10px 14px;
  font-weight: 600;
  cursor: pointer;
}
.reset .btn--primary {
  background: var(--bb-primary);
  border-color: var(--bb-primary);
  color: #111827;
}
.reset .muted { color: #6b7280; }

/* field spacing */
.reset .field { display: grid; gap: 8px; }

/* Logo fallback (works even without Tailwind) */
.bb-logo {
  width: 42px; height: 42px;
  display: grid; place-items: center;
  border-radius: 10px;
  background: #16a34a;
  color: #f8fafc;
  padding: 6px;
}
`;

export default function ResetPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");

  const canSubmit = email.trim() && !loading;

  const msg = (code, fallback) => {
    switch (code) {
      case "auth/invalid-email": return "Please enter a valid email address.";
      case "auth/user-not-found": return "No account found with that email.";
      case "auth/too-many-requests": return "Too many attempts. Try again later.";
      case "auth/network-request-failed": return "Network error. Check your connection.";
      default: return fallback || "Something went wrong. Try again.";
    }
  };

  async function onSubmit(e) {
    e.preventDefault();
    setErr(""); setInfo("");
    const addr = email.trim();
    if (!addr) {
      const m = "Enter your email, then click Send reset link.";
      setErr(m);
      toast.info("Email required", { description: m });
      return;
    }
    try {
      setLoading(true);
      await sendPasswordResetEmail(auth, addr);
      const ok = "Password reset email sent. Check your inbox.";
      setInfo(ok);
      toast.success("Reset email sent", { description: ok });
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
    <div className="reset reset-surface">
      <style>{LOCAL_CSS}</style>

      <div className="reset-page">
        <div className="reset-brand">
          <Logo className="bb-logo" />
          <div style={brandText}>BorrowBuddy</div>
        </div>

        <div className="reset-card">
          <h2 style={{ margin: "4px 0 16px", textAlign: "center", fontSize: 20, color: "#111827" }}>
            Reset your password
          </h2>

          <p className="muted" style={{ marginBottom: 12 }}>
            Enter the email associated with your account and we’ll send you a reset link.
          </p>

          {err && <div style={{ color: "crimson", fontSize: 14, marginBottom: 8 }}>{err}</div>}
          {info && <div style={{ color: "#065f46", fontSize: 14, marginBottom: 8 }}>{info}</div>}

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 12, width: "100%" }}>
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

            <Button
              type="submit"
              className="btn btn--primary"
              disabled={!canSubmit}
              title={!canSubmit ? "Enter your email" : "Send reset link"}
            >
              {loading ? "Sending…" : "Send reset link"}
            </Button>

            <hr style={sep} />

            <div style={{ display: "flex", justifyContent: "center", gap: 8, fontSize: 14 }}>
              <span className="muted">Remembered it?</span>
              <Link to="/login">Back to sign in</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
