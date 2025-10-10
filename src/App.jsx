import { Link } from "react-router-dom";
import NotificationBell from "./components/NotificationBell.jsx";

export default function App() {
  return (
    <div style={{ padding: 16 }}>
      <h1>BorrowBuddy</h1>
      <nav style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Link to="/home">Home</Link>
        <Link to="/list">List an item</Link>
        <Link to="/login">Login</Link>
        <Link to="/signup">Sign up</Link>
        <Link to="/favourites">Favourites</Link>
        <Link to="/browse">Browse</Link>
        <Link to="/forum">Forum</Link>
        <NotificationBell />
      </nav>
      <p>Replace these with Sprint 1.</p>
    </div>
  );
}
