"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, Mail, ShieldCheck } from "lucide-react";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (res.ok) router.push("/admin");
    else setError("Invalid email or password");
  };

  return (
    <main className="relative min-h-screen bg-signal-bg flex items-center justify-center px-5 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-60" />
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="absolute w-72 h-72 rounded-full bg-signal-teal/10 blur-3xl -top-20 -left-20"
      />
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative panel rounded-2xl p-7 sm:p-8 w-full max-w-sm"
      >
        <div className="w-11 h-11 rounded-xl bg-signal-teal/10 flex items-center justify-center mb-4">
          <ShieldCheck className="text-signal-teal" size={22} />
        </div>
        <p className="font-mono text-signal-teal text-xs uppercase tracking-widest mb-1">Restricted Area</p>
        <h1 className="font-display font-bold text-2xl text-signal-fog mb-6">Admin Access</h1>

        <label className="font-mono text-xs text-signal-mist">Email</label>
        <div className="mt-1 flex items-center gap-2 bg-signal-bg border border-signal-line rounded px-3 py-2.5 focus-within:border-signal-teal transition-colors">
          <Mail size={16} className="text-signal-mist shrink-0" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-transparent text-sm text-signal-fog outline-none w-full"
            placeholder="you@example.com"
          />
        </div>

        <label className="font-mono text-xs text-signal-mist mt-4 block">Password</label>
        <div className="mt-1 flex items-center gap-2 bg-signal-bg border border-signal-line rounded px-3 py-2.5 focus-within:border-signal-teal transition-colors">
          <Lock size={16} className="text-signal-mist shrink-0" />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-transparent text-sm text-signal-fog outline-none w-full"
            placeholder="••••••••"
          />
        </div>

        {error && <p className="text-xs text-red-400 mt-3 font-mono">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-6 bg-signal-teal text-signal-bg font-mono text-sm font-medium py-2.5 rounded hover:bg-signal-teal/90 transition-colors disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </motion.form>
    </main>
  );
}   