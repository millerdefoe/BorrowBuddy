// src/components/IdleLogout.jsx
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { logout } from "@/src/firebase/auth";

const DEFAULT_IDLE_MS = 2 * 60 * 1000; // 20 minutes

export default function IdleLogout({ idleMs = DEFAULT_IDLE_MS }) {
  const navigate = useNavigate();
  const timerRef = useRef(null);

  useEffect(() => {
    const reset = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(async () => {
        try {
          await logout();
        } finally {
          toast.info("Signed out due to inactivity");
          navigate("/login", { replace: true });
        }
      }, idleMs);
    };

    const onEvent = (e) => {

      if (e.type === "visibilitychange" && document.visibilityState !== "visible") return;
      reset();
    };

    const events = [
      "mousemove",
      "mousedown",
      "keydown",
      "touchstart",
      "scroll",
      "focus",
      "visibilitychange",
    ];

    events.forEach((evt) => window.addEventListener(evt, onEvent, { passive: true }));
    reset();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((evt) => window.removeEventListener(evt, onEvent));
    };
  }, [idleMs, navigate]);

  return null;
}
