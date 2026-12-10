"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Github, Linkedin, Mail, Send, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { SectionHeading } from "./Skills";

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setIsSubmitting(true);
    setResult(null);

    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      message: String(formData.get("message") || ""),
    };

    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
    if (accessKey) formData.append("access_key", accessKey);

    // 1) email via Web3Forms  2) copy saved to the dashboard inbox (Neon)
    const [mail, saved] = await Promise.allSettled([
      fetch("https://api.web3forms.com/submit", { method: "POST", body: formData }).then((r) => r.json()),
      fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).then((r) => r.ok),
    ]);

    const mailOk = mail.status === "fulfilled" && !!mail.value?.success;
    const dbOk = saved.status === "fulfilled" && saved.value === true;

    if (mailOk || dbOk) {
      setResult({ success: true, message: "Message sent successfully! I'll reply soon." });
      form.reset();
    } else {
      setResult({ success: false, message: "Something went wrong. Please try again or email me directly." });
    }
    setIsSubmitting(false);
  };

  const field =
    "mt-1 w-full bg-signal-bg border border-signal-line rounded px-3 py-2 text-sm text-signal-fog focus:outline-none focus:border-signal-teal transition-colors";

  return (
    <section id="contact" className="relative py-16 sm:py-20 md:py-24 border-t border-signal-line bg-signal-panel/30">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10 grid md:grid-cols-2 gap-10 md:gap-12">
        <div>
          <SectionHeading
            eyebrow="Get in touch"
            title="Let's build something."
            sub="Open to full stack and data engineering internships, junior roles, and freelance collaborations. Reach out, I usually reply within a day."
          />
          <div className="mt-8 flex items-center gap-5">
            <a href="mailto:thariduherath7@gmail.com" className="flex items-center gap-2 text-sm text-signal-mist hover:text-signal-teal transition-colors">
              <Mail size={18} /> thariduherath7@gmail.com
            </a>
          </div>
          <div className="mt-4 flex items-center gap-5 text-signal-mist">
            <a href="https://github.com/ThariduNherath" target="_blank" rel="noreferrer" className="hover:text-signal-teal transition-colors"><Github size={20} /></a>
            <a href="https://www.linkedin.com/in/tharidu-herath/" target="_blank" rel="noreferrer" className="hover:text-signal-teal transition-colors"><Linkedin size={20} /></a>
          </div>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          onSubmit={handleSubmit}
          className="panel rounded-xl p-6 space-y-4 relative"
        >
          <div>
            <label className="font-mono text-xs text-signal-mist">Name</label>
            <input name="name" required maxLength={100} className={field} placeholder="Your name" />
          </div>
          <div>
            <label className="font-mono text-xs text-signal-mist">Email</label>
            <input type="email" name="email" required maxLength={150} className={field} placeholder="you@example.com" />
          </div>
          <div>
            <label className="font-mono text-xs text-signal-mist">Message</label>
            <textarea name="message" rows={4} required maxLength={5000} className={field} placeholder="Tell me about your project..." />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 bg-signal-teal text-signal-bg font-mono text-sm font-medium py-2.5 rounded hover:bg-signal-teal/90 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <><Loader2 className="animate-spin" size={16} /> Sending...</>
            ) : (
              <>Send Message <Send size={15} /></>
            )}
          </button>

          {result && (
            <div className={`p-3 rounded text-xs font-mono flex items-center gap-2 ${result.success ? "bg-signal-teal/10 text-signal-teal border border-signal-teal/30" : "bg-red-500/10 text-red-400 border border-red-500/30"}`}>
              {result.success ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              <span>{result.message}</span>
            </div>
          )}
        </motion.form>
      </div>
    </section>
  );
}