"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Reply, Mail } from "lucide-react";
import { Msg, api } from "./shared";

const when = (d: string) =>
  new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function MessagesTab({ messages, reload }: { messages: Msg[]; reload: () => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const list = unreadOnly ? messages.filter((m) => !m.is_read) : messages;

  const toggle = async (m: Msg) => {
    setOpen(open === m.id ? null : m.id);
    if (!m.is_read) { await api("/api/messages", "PATCH", { id: m.id, is_read: true }); reload(); }
  };
  const markUnread = async (m: Msg) => { await api("/api/messages", "PATCH", { id: m.id, is_read: false }); reload(); };
  const remove = async (id: number) => {
    if (!confirm("Delete this message?")) return;
    await api(`/api/messages?id=${id}`, "DELETE");
    reload();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-xl text-signal-fog">Inbox</h2>
        <button
          onClick={() => setUnreadOnly((v) => !v)}
          className={`font-mono text-xs px-3 py-1.5 rounded-full border transition-colors ${unreadOnly ? "bg-signal-teal/10 border-signal-teal text-signal-teal" : "border-signal-line text-signal-mist"}`}
        >
          Unread only
        </button>
      </div>

      {!list.length && (
        <div className="panel rounded-xl p-8 text-center text-signal-mist">
          <Mail className="mx-auto mb-2 text-signal-teal/50" />
          <p className="font-mono text-sm">{unreadOnly ? "No unread messages." : "No messages yet."}</p>
        </div>
      )}

      <div className="space-y-2">
        {list.map((m) => (
          <div key={m.id} className={`panel rounded-xl overflow-hidden transition-colors ${!m.is_read ? "border-signal-teal/50" : ""}`}>
            <button onClick={() => toggle(m)} className="w-full text-left p-4 flex items-start gap-3">
              <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${m.is_read ? "bg-signal-line" : "bg-signal-teal"}`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className={`truncate text-sm ${m.is_read ? "text-signal-mist" : "text-signal-fog font-semibold"}`}>{m.name}</p>
                  <p className="font-mono text-[10px] text-signal-mist shrink-0">{when(m.created_at)}</p>
                </div>
                <p className="font-mono text-[11px] text-signal-amber truncate">{m.email}</p>
                {open !== m.id && <p className="text-xs text-signal-mist mt-1 line-clamp-1">{m.message}</p>}
              </div>
            </button>
            <AnimatePresence initial={false}>
              {open === m.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="px-4 pb-4 pl-9">
                    <p className="text-sm text-signal-fog/90 whitespace-pre-wrap break-words leading-relaxed">{m.message}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message")}`}
                        className="flex items-center gap-1.5 bg-signal-teal text-signal-bg font-mono text-xs font-medium px-3 py-1.5 rounded hover:bg-signal-teal/90"
                      >
                        <Reply size={13} /> Reply
                      </a>
                      <button onClick={() => markUnread(m)} className="font-mono text-xs text-signal-mist hover:text-signal-teal border border-signal-line rounded px-3 py-1.5">
                        Mark unread
                      </button>
                      <button onClick={() => remove(m.id)} className="flex items-center gap-1.5 font-mono text-xs text-signal-mist hover:text-red-400 border border-signal-line rounded px-3 py-1.5">
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}