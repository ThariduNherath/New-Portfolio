"use client";
import { useEffect, useState } from "react";

export function useSetting<T>(key: string, fallback: T): T {
  const [v, setV] = useState<T>(fallback);
  useEffect(() => {
    fetch(`/api/settings?key=${key}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (d && d.value) setV(d.value as T); })
      .catch(() => {});
  }, [key]);
  return v;
}