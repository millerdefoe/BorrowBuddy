import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import {
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
} from "firebase/auth";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { auth, signInWithGoogle, signInWithFacebook } from "../firebase/firebase.js";

// Icons
import { FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import { FaGoogle, FaFacebook } from "react-icons/fa";

const Login = () => {
    const [form, setForm] = useState({ email: "", password: "" });
    const [showPwd, setShowPwd] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [user, loading] = useAuthState(auth);
    const navigate = useNavigate();

    const onChange = (e) =>
        setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

    const onSubmit = async (e) => {
        e.preventDefault();
        const { email, password } = form;
        if (!email) return toast.error("Email is required!");
        if (!password) return toast.error("Password is required!");

        try {
            setSubmitting(true);
            await signInWithEmailAndPassword(auth, email, password);
            toast.success("Signed in successfully");
            navigate("/");
        } catch (err) {
            switch (err.code) {
                case "auth/invalid-email":
                    toast.error("Invalid email address");
                    break;
                case "auth/user-not-found":
                    toast.error("User not registered");
                    break;
                case "auth/wrong-password":
                    toast.error("Wrong password");
                    break;
                case "auth/too-many-requests":
                    toast.error("Too many attempts — try later");
                    break;
                default:
                    toast.error(err.message || "Sign-in failed");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const onReset = async () => {
        if (!form.email) return toast.info("Enter your email first");
        try {
            await sendPasswordResetEmail(auth, form.email);
            toast.success("Password reset email sent");
        } catch (err) {
            toast.error(err.message || "Failed to send reset email");
        }
    };

    useEffect(() => {
        if (!loading && user) navigate("/");
    }, [user, loading, navigate]);

    return (
        <div className="min-h-screen w-full bg-gradient-to-b from-indigo-50 to-indigo-100 flex flex-col items-center">
            {/* Logo */}
            <div className="mt-12 mb-4 w-16 h-16 rounded-2xl bg-gray-900 flex items-center justify-center">
                <span className="text-white text-xl font-bold">L</span>
            </div>

            {/* Heading */}
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 text-center">
                Welcome to LendShare
            </h1>
            <p className="text-gray-500 mt-2 mb-6 text-center">
                Sign in to your account
            </p>

            {/* Card */}
            <div className="w-[92%] max-w-[680px] bg-white rounded-2xl shadow-md p-6 md:p-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Sign In</h2>

                <form onSubmit={onSubmit} className="space-y-4">
                    {/* Email */}
                    <div className="relative">
                        <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={onChange}
                            placeholder="Enter your email"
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
                            placeholder="Enter your password"
                            autoComplete="current-password"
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

                    {/* Forgot password */}
                    <div className="text-right -mt-2">
                        <button
                            type="button"
                            onClick={onReset}
                            className="text-sm text-gray-600 hover:text-gray-800 underline underline-offset-2"
                        >
                            Forgot password?
                        </button>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full h-[44px] rounded-md bg-gray-900 text-white font-semibold flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60 transition"
                    >
                        {submitting ? "Signing in..." : "Sign In"} <span aria-hidden>→</span>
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
                                toast.success("Signed in with Google");
                                navigate("/");
                            } catch (err) {
                                toast.error(err.message || "Google sign-in failed");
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
                                toast.success("Signed in with Facebook");
                                navigate("/");
                            } catch (err) {
                                toast.error(err.message || "Facebook sign-in failed");
                            }
                        }}
                        className="w-full h-[44px] rounded-md border border-gray-200 bg-white text-gray-800 font-medium flex items-center justify-center gap-3 hover:bg-gray-50 transition"
                    >
                        <FaFacebook /> Continue with Facebook
                    </button>
                </div>

                {/* Footer */}
                <p className="text-center text-sm text-gray-600 mt-6">
                    Don&apos;t have an account?{" "}
                    <Link to="/signup" className="text-indigo-600 hover:text-indigo-700 font-medium">
                        Sign up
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

export default Login;
