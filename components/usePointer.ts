"use client";
import { useEffect, useRef } from "react";

// Cursor position in normalised screen coordinates (-1..1, y up). `active` = cursor is over the page.
export function usePointer() {
  const p = useRef({ x: 0, y: 0, active: false });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      p.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      p.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      p.current.active = true;
    };
    const leave = () => { p.current.active = false; };
    const up = (e: PointerEvent) => { if (e.pointerType !== "mouse") p.current.active = false; }; // touch: no hover
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, []);
  return p;
}