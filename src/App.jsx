// src/App.jsx
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase/firebase";
import NotificationBell from "./components/NotificationBell.jsx";

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = loading
  useEffect(() => onAuthStateChanged(auth, setUser), []);

  return (
    <div style={{ padding: 16 }}>
      <h1>BorrowBuddy</h1>

      {/* Keep their nav, add your conditional links/bell */}
      <nav style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Link to="/home">Home</Link>
        <Link to="/list">List an item</Link>
        <Link to="/login">Login</Link>
        <Link to="/signup">Sign up</Link>
        <Link to="/favourites">Favourites</Link>

        {/* Your extras (optional) */}
        <Link to="/listings">Listings</Link>
        <Link to="/requests">Requests</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/about">About Us</Link>
        //<Link to="/forum">Forum</Link>

        {/* Show Profile + bell only when logged in */}
        {user && <Link to="/profile">Profile</Link>}
        {user && <NotificationBell />}


      </nav>

      <p style={{ marginTop: 8 }}>Replace these with Sprint 1.</p>
    </div>
  );
}
