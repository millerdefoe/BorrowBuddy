// src/components/Navbar.jsx
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/firebase";
import { logout } from "../firebase/auth";
import Logo from "./Logo";
import NotificationBell from "./NotificationBell";
import IdleLogout from "./IdleLogout"; 

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  async function handleSignOut() {
    try {
      await logout();
    } finally {
      setIsOpen(false);
      navigate("/login", { replace: true });
    }
  }

  const BurgerIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
         fill="currentColor" className={`h-6 w-6 ${isOpen ? "hidden" : "block"}`} viewBox="0 0 16 16">
      <path fillRule="evenodd"
            d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"/>
    </svg>
  );
  const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
         fill="currentColor" className={`h-6 w-6 ${isOpen ? "block" : "hidden"}`} viewBox="0 0 16 16">
      <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708"/>
    </svg>
  );

  const navLinkClass =
    "flex items-center justify-center py-1 transition hover:bg-gray-100 md:rounded-sm md:p-2";

  return (
    <nav className="flex w-full flex-col p-2 md:flex-row md:items-center md:justify-between md:p-4">
      {/* Brand + burger */}
      <div className="flex w-full items-center gap-3 p-4 md:gap-4">
        <div className="flex gap-2">
          <Logo className="flex h-8 w-8 items-center justify-center" />
          <p className="text-2xl font-semibold">BorrowBuddy</p>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="ml-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm p-1 hover:bg-gray-50 hover:outline-1 hover:outline-gray-300 active:bg-gray-100 md:hidden"
          aria-label="Toggle navigation"
        >
          <BurgerIcon />
          <CloseIcon />
        </button>
      </div>

      {/* Links + auth actions */}
      <div
        className={`grid w-full transform grid-cols-1 items-center justify-end gap-2 transition-all duration-300 ease-in-out
                    md:flex md:max-h-screen md:scale-100 md:gap-4
                    ${isOpen ? "max-h-screen scale-100 overflow-visible" : "max-h-0 scale-95 overflow-hidden md:overflow-visible"}`}
      >
        <Link className={navLinkClass} to="/home" onClick={() => setIsOpen(false)}>
          Home
        </Link>
        <Link className={navLinkClass} to="/listings" onClick={() => setIsOpen(false)}>
          Listings
        </Link>
        <Link className={navLinkClass} to="/favourites" onClick={() => setIsOpen(false)}>
          Favourites
        </Link>
        <Link className={navLinkClass} to="/forum" onClick={() => setIsOpen(false)}>
          Forum
        </Link>
        <Link className={navLinkClass} to="/contact" onClick={() => setIsOpen(false)}>
          Contact
        </Link>
        <Link className={navLinkClass} to="/about" onClick={() => setIsOpen(false)}>
          About Us
        </Link>


        <div className="flex items-center justify-center gap-2 px-2">
          {user ? (
            <>
              <Link className={navLinkClass} to="/profile" onClick={() => setIsOpen(false)}>
                Profile
              </Link>
              <NotificationBell />

              <button
                type="button"
                onClick={handleSignOut}
                className={`${navLinkClass} bg-transparent appearance-none`}
                title="Sign out"
              >
                Sign out
              </button>

              {/* For quick testing you can pass 10*1000; change to 20*60*1000 for 20m. */}
              <IdleLogout idleMs={2 * 60 * 1000} />
            </>
          ) : (
            <>
              <Link className={navLinkClass} to="/login" onClick={() => setIsOpen(false)}>
                Login
              </Link>
              <Link className={navLinkClass} to="/signup" onClick={() => setIsOpen(false)}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
