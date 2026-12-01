"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ExternalLink, Download, LayoutDashboard, FolderKanban, Mail, FileText, Award } from "lucide-react";
import Overview from "@/components/admin/Overview";
import ProjectsTab from "@/components/admin/ProjectsTab";
import CertificatesTab from "@/components/admin/CertificatesTab";
import MessagesTab from "@/components/admin/MessagesTab";
import ContentTab from "@/components/admin/ContentTab";
import type { Project, Msg } from "@/components/admin/shared";

type Tab = "overview" | "projects" | "certs" | "messages" | "content";

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProjects = useCallback(async () => {
    const r = await fetch("/api/projects?all=1", { cache: "no-store" });
    if (r.ok) setProjects(await r.json());
    setLoading(false);
  }, []);
  const loadMessages = useCallback(async () => {
    const r = await fetch("/api/messages", { cache: "no-store" });
    if (r.ok) setMessages(await r.json());
  }, []);

  useEffect(() => {
    try { localStorage.setItem("noTrack", "1"); } catch {} // don't count your own visits
    loadProjects();
    loadMessages();
  }, [loadProjects, loadMessages]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const exportJSON = async () => {
    const get = (u: string) => fetch(u, { cache: "no-store" }).then((r) => r.json()).catch(() => null);
    const [p, c, m, about, skills] = await Promise.all([
      get("/api/projects?all=1"), get("/api/certificates"), get("/api/messages"),
      get("/api/settings?key=about"), get("/api/settings?key=skills"),
    ]);
    const data = {
      exportedAt: new Date().toISOString(),
      projects: p, certificates: c, messages: m, about: about?.value ?? null, skills: skills?.value ?? null,
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const unread = messages.filter((m) => !m.is_read).length;
  const tabs: { id: Tab; label: string; Icon: any; badge?: number }[] = [
    { id: "overview", label: "Overview", Icon: LayoutDashboard },
    { id: "projects", label: "Projects", Icon: FolderKanban },
    { id: "certs", label: "Certificates", Icon: Award },
    { id: "messages", label: "Messages", Icon: Mail, badge: unread },
    { id: "content", label: "Content", Icon: FileText },
  ];

  return (
    <main className="min-h-screen bg-signal-bg relative">
      <div className="absolute inset-x-0 top-0 h-64 grid-bg opacity-40 pointer-events-none" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-10 py-8">
        <header className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <p className="font-mono text-signal-teal text-xs uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-signal-teal animate-pulseGlow" /> Control Center
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-signal-fog mt-1">Portfolio Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={exportJSON} className="flex items-center gap-1.5 font-mono text-xs text-signal-mist hover:text-signal-teal border border-signal-line rounded px-3 py-2 transition-colors"><Download size={14} /> Backup</button>
            <a href="/" target="_blank" className="flex items-center gap-1.5 font-mono text-xs text-signal-mist hover:text-signal-teal border border-signal-line rounded px-3 py-2 transition-colors"><ExternalLink size={14} /> Site</a>
            <button onClick={logout} className="flex items-center gap-1.5 font-mono text-xs text-signal-mist hover:text-red-400 border border-signal-line rounded px-3 py-2 transition-colors"><LogOut size={14} /> Logout</button>
          </div>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-signal-line mb-6">
          {tabs.map(({ id, label, Icon, badge }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 font-mono text-sm whitespace-nowrap border-b-2 -mb-px transition-colors ${tab === id ? "border-signal-teal text-signal-teal" : "border-transparent text-signal-mist hover:text-signal-fog"}`}
            >
              <Icon size={15} /> {label}
              {!!badge && <span className="bg-signal-teal text-signal-bg text-[10px] font-bold rounded-full px-1.5 min-w-[18px] text-center">{badge}</span>}
            </button>
          ))}
        </nav>

        {loading ? (
          <p className="font-mono text-sm text-signal-mist">Loading...</p>
        ) : (
          <>
            {tab === "overview" && <Overview projects={projects} messages={messages} />}
            {tab === "projects" && <ProjectsTab projects={projects} reload={loadProjects} />}
            {tab === "certs" && <CertificatesTab />}
            {tab === "messages" && <MessagesTab messages={messages} reload={loadMessages} />}
            {tab === "content" && <ContentTab />}
          </>
        )}
      </div>
    </main>
  );
}