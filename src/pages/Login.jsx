import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdArrowBackIos } from "react-icons/md";
import { auth } from "../firebase/firebase.js";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useAuthState } from "react-firebase-hooks/auth";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const initialState = { email: "", password: "" };

function Login() {
  const [data, setData] = useState(initialState);
  const { email, password } = data;

  // react-firebase-hooks: gives user (firebase.User|null), loading, error (hook error)
  const [user, loading, hookError] = useAuthState(auth);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Email is required!");
      return;
    }
    if (!password) {
      toast.error("Password is required!");
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Navigation happens in the effect below once `user` is non-null
      toast.success("Signed in!");
    } catch (err) {
      // Handle common auth errors
      switch (err.code) {
        case "auth/invalid-email":
          toast.error("Invalid email address.");
          break;
        case "auth/user-not-found":
          toast.error("No account found for this email.");
          break;
        case "auth/wrong-password":
          toast.error("Incorrect password.");
          break;
        case "auth/too-many-requests":
          toast.error("Too many attempts. Try again later.");
          break;
        default:
          toast.error("Sign-in failed. Please try again.");
      }
      // Optional: console for debugging
      console.error("[Login] signIn error:", err);
    }
  };

  useEffect(() => {
    if (loading) return;           // still checking auth
    if (user) navigate("/");       // already signed in -> home
  }, [user, loading, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  return (
      <div className="max-w-xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between text-purple-600 font-semibold">
          <Link to="/signup" className="flex items-center text-sm">
            <MdArrowBackIos />
            Back to sign up
          </Link>
          <span className="text-sm cursor-default">Need any help?</span>
        </div>

        <h1 className="text-2xl text-gray-800 text-center font-medium mt-6">Login</h1>
        <p className="text-gray-500 text-center mb-4">Sign in to continue</p>

        {/* Hook error (rare) */}
        {hookError && (
            <div className="my-4 text-center text-red-600">
              {hookError.message}
            </div>
        )}

        <form
            onSubmit={handleSubmit}
            className="flex flex-col items-center gap-3 mt-2"
        >
          <label className="relative w-full max-w-md">
            <input
                type="email"
                name="email"
                value={email}
                id="email"
                onChange={handleChange}
                autoComplete="email"
                className="w-full px-6 py-3 rounded-full border border-gray-300 outline-none focus:border-purple-600 transition"
                placeholder="Email"
            />
          </label>

          <label className="relative w-full max-w-md">
            <input
                type="password"
                name="password"
                value={password}
                id="password"
                onChange={handleChange}
                autoComplete="current-password"
                className="w-full px-6 py-3 rounded-full border border-gray-300 outline-none focus:border-purple-600 transition"
                placeholder="Password"
            />
          </label>

          <button
              type="submit"
              disabled={loading}
              className="w-full max-w-md py-3 rounded-full bg-purple-700 text-white font-semibold mt-2 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Submit"}
          </button>
        </form>

        {/* Toasts (you can move this to App.jsx to use globally) */}
        <ToastContainer position="top-center" />
      </div>
  );
}

export default Login;
