"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Download } from "lucide-react";
import BgSwitcher from "./BgSwitcher";

const links = [
  { href: "/#home", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#stack", label: "Stack" },
  { href: "/#data", label: "Data" },
  { href: "/#projects", label: "Projects" },
  { href: "/#journey", label: "Journey" },
  { href: "/blog", label: "Notes" },
  { href: "/#contact", label: "Contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        open
          ? "bg-signal-bg border-b border-signal-line"
          : scrolled
          ? "bg-signal-bg/90 backdrop-blur-md border-b border-signal-line"
          : ""
      }`}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between xl:grid xl:grid-cols-[1fr_auto_1fr] px-5 sm:px-6 md:px-10 h-16">
        <Link href="/#home" className="font-display font-bold text-lg text-signal-fog tracking-tight z-50">
          Tharidu<span className="text-signal-teal">.</span>dev
        </Link>

        <div className="hidden lg:flex items-center gap-5 xl:gap-7 font-mono text-sm text-signal-mist">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="relative group hover:text-signal-teal transition-colors">
              {l.label}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-signal-teal group-hover:w-full transition-all duration-300" />
            </Link>
          ))}
        </div>

        {/* keeps the links centred while the buttons are pinned to the screen edge on xl+ */}
        <span className="hidden xl:block" />

        <div className="flex items-center gap-2 z-50 lg:-mr-6 xl:mr-0 xl:absolute xl:right-10 xl:top-0 xl:h-16">
          <a
            href="/api/resume"
            download
            className="hidden lg:flex items-center gap-1.5 text-sm font-mono border border-signal-teal/40 text-signal-teal px-3.5 py-1.5 rounded hover:bg-signal-teal/10 transition-colors"
          >
            <Download size={14} /> CV
          </a>
          <BgSwitcher />
          <button aria-label="Toggle menu" onClick={() => setOpen((v) => !v)} className="lg:hidden text-signal-fog p-1.5">
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, clipPath: "circle(0% at 100% 0%)" }}
            animate={{ opacity: 1, clipPath: "circle(150% at 100% 0%)" }}
            exit={{ opacity: 0, clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="lg:hidden fixed inset-0 h-[100dvh] bg-signal-bg flex flex-col items-center justify-center gap-5"
          >
            {links.map((l, i) => (
              <motion.div key={l.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06 }}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="font-display text-xl sm:text-2xl font-semibold text-signal-fog hover:text-signal-teal transition-colors"
                >
                  {l.label}
                </Link>
              </motion.div>
            ))}
            <motion.a
              href="/api/resume"
              download
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + links.length * 0.06 }}
              className="mt-3 flex items-center gap-2 font-mono text-xs sm:text-sm border border-signal-teal/40 text-signal-teal px-5 py-2 rounded"
            >
              <Download size={14} /> Download CV
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}