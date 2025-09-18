import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import {
    createUserWithEmailAndPassword,
    updateProfile,
} from "firebase/auth";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { auth, signInWithGoogle, signInWithFacebook } from "../firebase/firebase.js";

// icons
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff } from "react-icons/fi";
import { FaGoogle, FaFacebook } from "react-icons/fa";

const Signup = () => {
    const [form, setForm] = useState({ fullName: "", email: "", password: "" });
    const [agree, setAgree] = useState(false);
    const [showPwd, setShowPwd] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [user, loading] = useAuthState(auth);
    const navigate = useNavigate();

    const onChange = (e) =>
        setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

    const validate = () => {
        if (!form.fullName.trim()) return toast.error("Full name is required!");
        if (!form.email.trim()) return toast.error("Email is required!");
        if (form.password.length < 8)
            return toast.error("Password must be at least 8 characters!");
        if (!agree) return toast.error("Please accept the terms & privacy policy.");
        return true;
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        try {
            setSubmitting(true);
            const cred = await createUserWithEmailAndPassword(
                auth,
                form.email,
                form.password
            );
            // Save display name
            await updateProfile(cred.user, { displayName: form.fullName.trim() });
            toast.success("Account created 🎉");
            navigate("/");
        } catch (err) {
            if (err.code === "auth/email-already-in-use") {
                toast.error("Email already registered — try logging in.");
            } else {
                toast.error(err.message || "Signup failed. Try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    useEffect(() => {
        if (!loading && user) navigate("/");
    }, [user, loading, navigate]);

    return (
        <div className="min-h-screen w-full bg-gradient-to-b from-indigo-50 to-indigo-100 flex flex-col items-center">
            {/* Logo blob */}
            <div className="mt-12 mb-4 w-16 h-16 rounded-2xl bg-gray-900 flex items-center justify-center">
                <span className="text-white text-xl font-bold">L</span>
            </div>

            {/* Heading */}
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 text-center">
                Create your LendShare account
            </h1>
            <p className="text-gray-500 mt-2 mb-6 text-center">Sign up to get started</p>

            {/* Card */}
            <div className="w-[92%] max-w-[680px] bg-white rounded-2xl shadow-md p-6 md:p-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Sign Up</h2>

                <form onSubmit={onSubmit} className="space-y-4">
                    {/* Full Name */}
                    <div className="relative">
                        <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            name="fullName"
                            value={form.fullName}
                            onChange={onChange}
                            placeholder="Full name"
                            className="w-full h-[44px] pl-10 pr-3 rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition placeholder:text-gray-400"
                        />
                    </div>

                    {/* Email */}
                    <div className="relative">
                        <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={onChange}
                            placeholder="Email"
                            autoComplete="email"
                            className="w-full h-[44px] pl-10 pr-3 rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition placeholder:text-gray-400"
                        />
                    </div>

                    {/* Password */}
                    <div className="relative">
                        <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type={showPwd ? "text" : "password"}
                            name="password"
                            value={form.password}
                            onChange={onChange}
                            placeholder="Password (min 8 characters)"
                            autoComplete="new-password"
                            className="w-full h-[44px] pl-10 pr-10 rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition placeholder:text-gray-400"
                        />
                        <button
                            type="button"
                            aria-label={showPwd ? "Hide password" : "Show password"}
                            onClick={() => setShowPwd((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                            {showPwd ? <FiEyeOff /> : <FiEye />}
                        </button>
                    </div>

                    {/* Terms */}
                    <label className="flex items-center gap-3 text-sm text-gray-700">
                        <input
                            type="checkbox"
                            checked={agree}
                            onChange={(e) => setAgree(e.target.checked)}
                            className="w-4 h-4 accent-indigo-600"
                        />
                        <span>
              I agree to the{" "}
                            <a href="#tos" className="text-indigo-600 hover:underline">
                Terms & Conditions
              </a>{" "}
                            and{" "}
                            <a href="#privacy" className="text-indigo-600 hover:underline">
                Privacy Policy
              </a>
              .
            </span>
                    </label>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full h-[44px] rounded-md bg-gray-900 text-white font-semibold flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60 transition"
                    >
                        {submitting ? "Creating account..." : "Create account"} <span aria-hidden>→</span>
                    </button>
                </form>

                {/* Divider */}
                <div className="flex items-center gap-3 my-6 text-gray-400">
                    <div className="flex-1 h-px bg-gray-200" />
                    <span className="text-sm">or</span>
                    <div className="flex-1 h-px bg-gray-200" />
                </div>

                {/* OAuth */}
                <div className="space-y-3">
                    <button
                        type="button"
                        onClick={async () => {
                            try {
                                await signInWithGoogle();
                                toast.success("Signed up with Google");
                                navigate("/");
                            } catch (err) {
                                toast.error(err.message || "Google sign-up failed");
                            }
                        }}
                        className="w-full h-[44px] rounded-md border border-gray-200 bg-white text-gray-800 font-medium flex items-center justify-center gap-3 hover:bg-gray-50 transition"
                    >
                        <FaGoogle /> Continue with Google
                    </button>

                    <button
                        type="button"
                        onClick={async () => {
                            try {
                                await signInWithFacebook();
                                toast.success("Signed up with Facebook");
                                navigate("/");
                            } catch (err) {
                                toast.error(err.message || "Facebook sign-up failed");
                            }
                        }}
                        className="w-full h-[44px] rounded-md border border-gray-200 bg-white text-gray-800 font-medium flex items-center justify-center gap-3 hover:bg-gray-50 transition"
                    >
                        <FaFacebook /> Continue with Facebook
                    </button>
                </div>

                {/* Footer */}
                <p className="text-center text-sm text-gray-600 mt-6">
                    Already have an account?{" "}
                    <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
                        Log in
                    </Link>
                </p>
            </div>

            <p className="text-xs text-gray-500 mt-6 mb-10">
                By continuing, you agree to our{" "}
                <a className="underline underline-offset-2" href="#tos">Terms of Service</a> and{" "}
                <a className="underline underline-offset-2" href="#privacy">Privacy Policy</a>
            </p>

            <ToastContainer />
        </div>
    );
};

export default Signup;
