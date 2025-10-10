import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, signInWithGoogle, signInWithFacebook } from "../firebase/firebase.js";
import GoogleLogo from "../assets/Google.png";
import FacebookLogo from "../assets/Facebook.png";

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
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/user-disabled":
        return "This account has been disabled.";
      case "auth/user-not-found":
      case "auth/wrong-password": return "Incorrect email or password.";
      case "auth/too-many-requests": return "Too many attempts. Try again later.";
      default: return fallback || "Failed to sign in.";
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setErr("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), pw);
      navigate("/");
    } catch (e2) {
      setErr(msg(e2?.code, e2?.message));
    } finally {
      setLoading(false);
    }
  };

  const Brand = () => (
      <div style={{ display:"flex", alignItems:"center", gap:10, justifyContent:"center", marginBottom: 6 }}>
        <div style={{ width:28, height:28, borderRadius:8, display:"grid", placeItems:"center", background:"#19c37d1a", fontSize:14 }}>🤝</div>
        <div style={{ fontWeight:700, fontSize:18 }}>BorrowBuddy</div>
      </div>
  );

  const Line = ({label}) => (
      <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:14 }}>
        <div style={{ flex:1, height:1, background:"var(--bb-line,#e5e7eb)" }} />
        {label && <div style={{ color:"#6b7280", fontSize:13 }}>{label}</div>}
        <div style={{ flex:1, height:1, background:"var(--bb-line,#e5e7eb)" }} />
      </div>
  );

  const Social = ({onClick, icon, text}) => (
      <button
          type="button"
          onClick={onClick}
          style={{
            width:"100%", padding:"0.75rem", borderRadius:999, border:"1px solid #cbd5e1",
            background:"#fff", color:"#111", display:"flex", alignItems:"center",
            justifyContent:"center", gap:8, cursor:"pointer", boxShadow:"0 1px 2px rgba(0,0,0,.06)",
            fontSize:14, fontWeight:500
          }}>
        <img src={icon} alt="" style={{ width:18, height:18 }} />
        {text}
      </button>
  );

  return (
      <div style={{ maxWidth: 420, width:"100%", margin:"6vh auto" }}>
        <div style={{
          border:"1px solid var(--bb-card,#e5e7eb)", borderRadius:14, padding:"22px",
          boxShadow:"0 2px 10px rgba(0,0,0,0.06)"
        }}>
          <Brand />
          <h2 style={{ textAlign:"center", margin:"4px 0 14px", fontSize:22 }}>Sign in</h2>

          {err && (
              <div role="alert" style={{
                padding:"8px 10px", border:"1px solid #c62828", background:"rgba(198,40,40,0.08)",
                borderRadius:8, marginBottom:10, fontSize:13
              }}>{err}</div>
          )}

          <form onSubmit={onSubmit}>
            <label style={{ display:"block", marginBottom:6, fontSize:13 }}>Email or mobile phone number</label>
            <input
                type="email"
                value={email}
                onChange={(e)=>setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="username"
                required
                style={{
                  width:"90%", padding:"0.6rem 0.7rem", borderRadius:8, border:"1px solid #cbd5e1",
                  background:"transparent", color:"inherit", fontSize:14
                }}
            />

            <label style={{ display:"block", margin:"10px 0 6px", fontSize:13 }}>Your password</label>
            <div style={{ position:"relative" }}>
              <input
                  type={show ? "text" : "password"}
                  value={pw}
                  onChange={(e)=>setPw(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  minLength={6}
                  required
                  style={{
                    width:"85%",
                    padding:"0.6rem 3.2rem 0.6rem 0.7rem", /* extra right padding so text never touches the toggle */
                    borderRadius:8,
                    border:"1px solid #cbd5e1",
                    background:"transparent",
                    color:"inherit",
                    fontSize:14
                  }}
              />
              <button
                  type="button"
                  onClick={()=>setShow(s=>!s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  style={{
                    position:"absolute", right:8, top:"50%", transform:"translateY(-50%)",
                    background:"transparent",
                    color:"#a1a1aa",
                    border:"none", outline:"none", boxShadow:"none",
                    padding:"2px 6px", borderRadius:6, fontSize:12, cursor:"pointer"
                  }}
              >
                {show ? "Hide" : "Show"}
              </button>
            </div>

            <button
                type="submit"
                disabled={!canSubmit}
                style={{
                  width:"100%", marginTop:12, padding:"0.75rem", borderRadius:999,
                  border:"1px solid #86efac", background:"#c4edd2", color:"#111",
                  fontWeight:600, cursor: canSubmit ? "pointer" : "not-allowed", fontSize:14
                }}
            >
              {loading ? "Logging in…" : "Login"}
            </button>
          </form>

          <div style={{ marginTop:8, fontSize:12.5, color:"#6b7280", lineHeight:1.4 }}>
            By continuing, you agree to the <a href="#">Terms of use</a> and <a href="#">Privacy Policy</a>.
          </div>

          <div style={{ marginTop:12, display:"flex", justifyContent:"space-between", fontSize:13 }}>
            <a href="#">Other issue with sign in</a>
            <a href="#">Forget your password</a>
          </div>

          <Line label="OR" />

          <div style={{ display:"grid", gap:10, marginTop:10 }}>
            <Social icon={FacebookLogo} text="Continue with Facebook"
                    onClick={async ()=>{ try { await signInWithFacebook(); navigate("/"); } catch(e){ setErr(e.message || "Facebook sign-in failed"); } }} />
            <Social icon={GoogleLogo} text="Continue with Google"
                    onClick={async ()=>{ try { await signInWithGoogle(); navigate("/"); } catch(e){ setErr(e.message || "Google sign-in failed"); } }} />
          </div>

          <Line label="New to our community" />

          <Link to="/signup"
                style={{ display:"block", marginTop:10, textAlign:"center",
                  border:"1px solid #cbd5e1", padding:"0.75rem", borderRadius:999,
                  textDecoration:"none", fontWeight:600, fontSize:14 }}>
            Create an account
          </Link>
        </div>

        <div style={{ textAlign:"center", marginTop:14, fontSize:12.5, color:"#6b7280" }}>
          <a href="#" style={{ marginRight:10 }}>Help Center</a> |
          <a href="#" style={{ margin: "0 10px" }}>Terms of Service</a> |
          <a href="#" style={{ marginLeft:10 }}>Privacy Policy</a>
        </div>
      </div>
    </div>
  );
}



