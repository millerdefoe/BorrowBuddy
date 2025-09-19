import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdArrowBackIos } from "react-icons/md";
import { auth } from "../firebase/firebase.js";
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { useAuthState } from "react-firebase-hooks/auth";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Signup() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree]       = useState(false);

  const [user, loading, hookError] = useAuthState(auth);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!fullName.trim()) {
      toast.error("Full name is required!");
      return;
    }
    if (!email.trim()) {
      toast.error("Email is required!");
      return;
    }
    if (!password) {
      toast.error("Password is required!");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    if (!agree) {
      toast.error("Please agree to the terms & privacy policy.");
      return;
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // Set display name so you can use it elsewhere
      await updateProfile(cred.user, { displayName: fullName });
      toast.success("Account created!");
      // Redirect happens in useEffect once user is available
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        toast.error("Email already registered. Try logging in.");
      } else if (err.code === "auth/invalid-email") {
        toast.error("Invalid email address.");
      } else if (err.code === "auth/weak-password") {
        toast.error("Weak password. Use at least 8 characters.");
      } else {
        toast.error("Registration failed. Please try again.");
      }
      console.error("[Signup] error:", err);
    }
  };

  useEffect(() => {
    if (loading) return;
    if (user) navigate("/");
  }, [user, loading, navigate]);

  return (
      <div className="max-w-xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between text-purple-600 font-semibold">
          <Link to="/login" className="flex items-center text-sm">
            <MdArrowBackIos />
            Back to login
          </Link>
          <span className="text-sm cursor-default">Need any help?</span>
        </div>

        <h1 className="text-2xl text-gray-800 text-center font-medium mt-6">Sign up</h1>
        <p className="text-gray-500 text-center mb-4">Fill the details to create your account</p>

        {hookError && (
            <div className="my-4 text-center text-red-600">
              {hookError.message}
            </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col items-center gap-3 mt-2">
          <label className="w-full max-w-md">
            <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                className="w-full px-6 py-3 rounded-full border border-gray-300 outline-none focus:border-purple-600 transition"
                placeholder="Full name"
            />
          </label>

          <label className="w-full max-w-md">
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="w-full px-6 py-3 rounded-full border border-gray-300 outline-none focus:border-purple-600 transition"
                placeholder="Email"
            />
          </label>

          <label className="w-full max-w-md">
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                className="w-full px-6 py-3 rounded-full border border-gray-300 outline-none focus:border-purple-600 transition"
                placeholder="Password (min 8 chars)"
            />
          </label>

          <div className="flex items-center w-full max-w-md mt-1">
            <input
                id="terms"
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="w-5 h-5 rounded text-purple-600 border-gray-300 focus:ring-2 focus:ring-purple-600"
            />
            <label htmlFor="terms" className="ml-3 text-sm text-gray-900">
              I agree with the{" "}
              <span className="text-purple-700 hover:underline">terms & conditions</span>{" "}
              and{" "}
              <span className="text-purple-700 hover:underline">privacy policy</span>.
            </label>
          </div>

          <button
              type="submit"
              disabled={loading}
              className="w-full max-w-md py-3 rounded-full bg-purple-700 text-white font-semibold mt-3 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Submit"}
          </button>
        </form>

        {/* Keep here or move to App.jsx to be global */}
        <ToastContainer position="top-center" />
      </div>
  );
}

export default Signup;
