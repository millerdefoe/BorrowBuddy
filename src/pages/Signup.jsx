import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, signInWithGoogle, signInWithFacebook } from "../firebase/firebase.js";
import GoogleLogo from "../assets/Google.png";
import FacebookLogo from "../assets/Facebook.png";

export default function Signup() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [pw, setPw] = useState("");
    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");
    const navigate = useNavigate();

    const canSubmit = name.trim() && email.trim() && pw.length >= 6 && !loading;
    const msg = (c,m) => c==="auth/email-already-in-use" ? "This email is already registered." :
        c==="auth/invalid-email" ? "Please enter a valid email address." :
            c==="auth/weak-password" ? "Password is too weak (min 6 characters)." :
                m || "Failed to sign up.";

    const onSubmit = async (e) => {
        e.preventDefault();
        if (!canSubmit) return;
        setErr(""); setLoading(true);
        try {
            const cred = await createUserWithEmailAndPassword(auth, email.trim(), pw);
            await updateProfile(cred.user, { displayName: name.trim() });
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
    const Step = ({n,active}) => (
        <div style={{
            width:20, height:20, borderRadius:999, display:"grid", placeItems:"center",
            border:"1px solid #cbd5e1", background: active ? "#10b98122" : "transparent", fontSize:11
        }}>{n}</div>
    );

    return (
        <div style={{ maxWidth: 420, width:"100%", margin:"6vh auto" }}>
            <div style={{
                border:"1px solid var(--bb-card,#e5e7eb)", borderRadius:14, padding:"22px",
                boxShadow:"0 2px 10px rgba(0,0,0,0.06)"
            }}>
                <Brand />
                <h2 style={{ textAlign:"center", margin:"4px 0 16px", fontSize:22 }}>Create an account</h2>

                <div style={{ display:"flex", alignItems:"center", gap:8, margin:"0 0 14px" }}>
                    <Step n={1} active /><div style={{ flex:1, height:2, background:"var(--bb-line,#e5e7eb)" }} />
                    <Step n={2} /><div style={{ flex:1, height:2, background:"var(--bb-line,#e5e7eb)" }} />
                    <Step n={3} />
                </div>

                {err && (
                    <div role="alert" style={{
                        padding:"8px 10px", border:"1px solid #c62828", background:"rgba(198,40,40,0.08)",
                        borderRadius:8, marginBottom:10, fontSize:13
                    }}>{err}</div>
                )}

                <form onSubmit={onSubmit}>
                    {/* add a touch more space above full name */}
                    <label style={{ display:"block", marginBottom:6, fontSize:13 }}>Full name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e)=>setName(e.target.value)}
                        placeholder="Your name"
                        required
                        style={{
                            width:"90%", padding:"0.6rem 0.7rem", borderRadius:8, border:"1px solid #cbd5e1",
                            background:"transparent", color:"inherit", fontSize:14
                        }}
                    />

                    <label style={{ display:"block", margin:"10px 0 6px", fontSize:13 }}>Email</label>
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

                    <label style={{ display:"block", margin:"10px 0 6px", fontSize:13 }}>Create your password</label>
                    <div style={{ position:"relative" }}>
                        <input
                            type={show ? "text" : "password"}
                            value={pw}
                            onChange={(e)=>setPw(e.target.value)}
                            placeholder="••••••••"
                            autoComplete="new-password"
                            minLength={6}
                            required
                            style={{
                                width:"85%",
                                padding:"0.6rem 3.2rem 0.6rem 0.7rem", /* more room for the toggle */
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
                        {loading ? "Creating…" : "Create account"}
                    </button>
                </form>

                <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:18 }}>
                    <div style={{ flex:1, height:1, background:"var(--bb-line,#e5e7eb)" }} />
                    <div style={{ color:"#6b7280", fontSize:13 }}>OR</div>
                    <div style={{ flex:1, height:1, background:"var(--bb-line,#e5e7eb)" }} />
                </div>

                <div style={{ display:"grid", gap:10, marginTop:10 }}>
                    <Social icon={FacebookLogo} text="Sign up with Facebook"
                            onClick={async ()=>{ try { await signInWithFacebook(); navigate("/"); } catch(e){ setErr(e.message || "Facebook sign-up failed"); } }} />
                    <Social icon={GoogleLogo} text="Sign up with Google"
                            onClick={async ()=>{ try { await signInWithGoogle(); navigate("/"); } catch(e){ setErr(e.message || "Google sign-up failed"); } }} />
                </div>

                <div style={{ textAlign:"center", marginTop:12, fontSize:13 }}>
                    Already have an account? <Link to="/login" style={{ fontWeight:600 }}>Sign in</Link>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}





