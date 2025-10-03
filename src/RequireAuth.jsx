import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase/firebase.js";
import { Navigate } from "react-router-dom";

export default function RequireAuth({ children }) {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    useEffect(() => onAuthStateChanged(auth, u => { setUser(u); setLoading(false); }), []);
    if (loading) return null;
    if (!user) return <Navigate to="/login" replace />;
    return children;
}