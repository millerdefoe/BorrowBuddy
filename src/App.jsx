import { Link } from "react-router-dom";

export default function App() {
  return (
    <div style={{ padding: 16 }}>
      <h1 className="text-red-500">BorrowBuddy</h1>
      <nav style={{ display: "flex", gap: 12 }}>
        <Link to="/browse">Browse</Link>
        <Link to="/list">List an item</Link>
        <Link to="/login">Login</Link>
        <Link to="/signup">Sign up</Link>
      </nav>
      <p>Replace these with Sprint 1.</p>
    </div>
  );
}
