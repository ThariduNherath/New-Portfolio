"use client";
import { useEffect } from "react";

// Counts one page view per browser session. Your own browser is skipped once you open /admin.
export default function Tracker() {
  useEffect(() => {
    try {
      if (localStorage.getItem("noTrack") || sessionStorage.getItem("viewed")) return;
      sessionStorage.setItem("viewed", "1");
      let id = localStorage.getItem("vid");
      if (!id) {
        id = Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem("vid", id);
      }
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "view", ref: id }),
      }).catch(() => {});
    } catch {}
  }, []);
  return null;
}