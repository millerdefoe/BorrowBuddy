import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../firebase/firebase.js";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import Logo from "../components/Logo";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Checkbox } from "@/components/ui/checkbox.jsx";
import { Button } from "@/components/ui/button.jsx";
import { toast } from "sonner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  const canSubmit = email.trim() && pw.length >= 6 && agree && !loading;

  const friendlyError = (code, message) => {
    switch (code) {
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/user-disabled":
        return "This account has been disabled.";
      case "auth/user-not-found":
      case "auth/wrong-password":
        return "Incorrect email or password.";
      case "auth/too-many-requests":
        return "Too many attempts. Please try again later.";
      default:
        return message || "Failed to sign in.";
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setErr("");
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pw);

      const ref = doc(db, "users", cred.user.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          uid: cred.user.uid,
          name: cred.user.displayName || email.split("@")[0],
          email: email.trim(),
          city: null,
          createdAt: serverTimestamp(),
        });
      }

      navigate("/browse");
    } catch (e) {
      setErr(friendlyError(e?.code, e?.message));
      toast.error("An error has occurred.", {
        description: friendlyError(e?.code, e?.message),
        style: {
          backgroundColor: "#f87171",
          color: "white",
          border: "1px solid #dc2626",
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid justify-items-center gap-8 px-4 py-10">
      <div className="flex items-center gap-1">
        <Logo></Logo>
        <p className="text-3xl font-semibold">BorrowBuddy</p>
      </div>
      <div className="grid w-full gap-2">
        <form
          className="mx-auto grid w-full max-w-[500px] justify-items-center gap-4 rounded-md border-1 border-neutral-600 p-4 shadow-md md:gap-6"
          onSubmit={onSubmit}
        >
          <p className="text-xl">Sign in</p>
          <div className="flex w-full flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="username"
              required
            ></Input>
          </div>

          <div className="flex w-full flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={show ? "text" : "password"}
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
                minLength={6}
              ></Input>
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute top-0 right-3 bottom-0 m-auto h-4 w-4"
              >
                {show ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                    className="cursor-pointer"
                  >
                    <path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7 7 0 0 0-2.79.588l.77.771A6 6 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755q-.247.248-.517.486z" />
                    <path d="M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829" />
                    <path d="M3.35 5.47q-.27.24-.518.487A13 13 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7 7 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709zm10.296 8.884-12-12 .708-.708 12 12z" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                    className="cursor-pointer"
                  >
                    <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z" />
                    <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Checkbox
              id="terms"
              checked={agree}
              onCheckedChange={(e) => setAgree(!agree)}
              className={"cursor-pointer"}
            ></Checkbox>
            <Label htmlFor="terms">
              I agree to the terms of use and privacy policy.
            </Label>
          </div>

          <Button
            type={"submit"}
            variant={"outline"}
            disabled={!agree}
            className={`w-full bg-green-500 font-semibold text-neutral-50 ${agree ? "cursor-pointer hover:bg-green-600 hover:text-neutral-50 active:bg-green-700 active:text-neutral-50" : ""}`}
          >
            {loading ? "Logging in…" : "Login"}
          </Button>
          <div className="flex w-full justify-between">
            <a className="text-sm underline" href="#">
              Need help signing in?
            </a>
            <a
              className="ml-auto text-sm underline"
              href="#"
              onClick={(e) => e.preventDefault()}
            >
              Forgot password
            </a>
          </div>
        </form>
        <div className="mx-auto grid w-full max-w-[500px]">
          <div className="my-4 flex items-center">
            <div className="flex-1 border-t border-gray-300"></div>
            <span className="px-4">New to BorrowBuddy?</span>
            <div className="flex-1 border-t border-gray-300"></div>
          </div>
          <Button
            type="button"
            variant={"outline"}
            className={"cursor-pointer"}
          >
            {" "}
            <Link
              to="/signup"
              aria-label="Create an account"
              className="w-full max-w-[400px] min-w-[200px]"
            >
              Create an account
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
