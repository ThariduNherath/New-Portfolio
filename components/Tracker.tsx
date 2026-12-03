"use client";
import { useEffect } from "react";

export default function Tracker() {
  useEffect(() => {
    try {
      if (localStorage.getItem("noTrack") || sessionStorage.getItem("viewed")) return;
      sessionStorage.setItem("viewed", "1");
      let id = localStorage.getItem("vid");
      const returning = !!id;
      if (!id) {
        id = Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem("vid", id);
      }
      const t0 = Date.now();
      let maxScroll = 0, rid: number | null = null;
      const onScroll = () => {
        const d = document.documentElement;
        maxScroll = Math.max(maxScroll, ((window.scrollY + window.innerHeight) / d.scrollHeight) * 100);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });

      fetch("/api/track", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "view", ref: id, path: location.pathname, referrer: document.referrer,
          screen: `${screen.width}x${screen.height}`, lang: navigator.language, returning,
        }),
      }).then((r) => r.json()).then((d) => (rid = d.id ?? null)).catch(() => {});

      const onHide = () => {
        if (document.visibilityState !== "hidden" || rid == null) return;
        navigator.sendBeacon("/api/track", new Blob([JSON.stringify({
          type: "engage", id: rid, vid: id, seconds: Math.round((Date.now() - t0) / 1000), scroll: Math.round(maxScroll),
        })], { type: "application/json" }));
      };
      document.addEventListener("visibilitychange", onHide);
      return () => {
        window.removeEventListener("scroll", onScroll);
        document.removeEventListener("visibilitychange", onHide);
      };
    } catch {}
  }, []);
  return null;
}