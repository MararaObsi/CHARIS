"use client";

import { Bell, ChevronDown, Heart, ThumbsUp, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { api } from "@/lib/api";
import { Announcement } from "@/lib/types";

export function AnnouncementNotifications() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [open, setOpen] = useState(false);
  const [expandedId, setExpandedId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const unreadCount = useMemo(() => announcements.filter((announcement) => !announcement.isRead).length, [announcements]);

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const result = await api<{ announcements: Announcement[] }>("/announcements");
        if (active) {
          setAnnouncements(result.announcements);
          setError("");
        }
      } catch (refreshError) {
        if (active) setError(refreshError instanceof Error ? refreshError.message : "Could not load announcements.");
      }
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  async function openAnnouncement(announcement: Announcement) {
    const nextOpen = expandedId === announcement.id ? "" : announcement.id;
    setExpandedId(nextOpen);
    if (announcement.isRead) return;
    try {
      const result = await api<{ announcement: Announcement }>(`/announcements/${announcement.id}/read`, { method: "PATCH" });
      setAnnouncements((current) => current.map((item) => item.id === result.announcement.id ? result.announcement : item));
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : "Could not mark this announcement as read.");
    }
  }

  async function reactToAnnouncement(announcement: Announcement, type: "like" | "love") {
    setBusy(`${announcement.id}-${type}`);
    try {
      const result = await api<{ announcement: Announcement }>(`/announcements/${announcement.id}/reaction`, { method: "PATCH", body: JSON.stringify({ type }) });
      setAnnouncements((current) => current.map((item) => item.id === result.announcement.id ? result.announcement : item));
    } catch (reactionError) {
      setError(reactionError instanceof Error ? reactionError.message : "Could not save your reaction.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="relative">
      <button type="button" aria-label={`Announcements${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`} aria-expanded={open} aria-controls="announcement-panel" onClick={() => setOpen((current) => !current)} className="relative inline-flex items-center gap-2 rounded-full border border-cyan-300/40 bg-[#16294d] px-3 py-2 text-sm font-semibold text-[#dce7f6] shadow-sm transition hover:border-cyan-200 hover:bg-[#20345b]">
        <Bell className="h-4 w-4" />
        <span className="hidden sm:inline">Announcements</span>
        {unreadCount > 0 && <span className="charis-announcement-status rounded-full bg-[#00D9F5] px-2 py-0.5 text-[0.65rem] font-bold">{unreadCount > 99 ? "99+" : unreadCount}</span>}
      </button>
      {open && (
        <section id="announcement-panel" className="mt-4 w-full max-w-2xl overflow-hidden rounded-2xl border border-cyan-300/25 bg-[#101C3A] text-[#F4F6FA] shadow-2xl shadow-[#071126]/40">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#16294d] px-4 py-3">
            <div><h2 className="font-bold text-[#F4F6FA]">Announcements</h2><p className="text-xs text-[#a9bdd8]">{unreadCount ? `${unreadCount} unread` : "You’re all caught up"}</p></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close announcements" className="rounded-full p-1.5 text-[#c9d7eb] transition hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
          </div>
          {error && <p role="alert" className="px-4 py-3 text-sm text-[#ffb5b5]">{error}</p>}
          <div className="max-h-[min(32rem,70vh)] divide-y divide-white/10 overflow-y-auto">
            {announcements.length === 0 && !error && <p className="px-4 py-6 text-center text-sm text-[#a9bdd8]">No announcements yet.</p>}
            {announcements.map((announcement) => {
              const expanded = expandedId === announcement.id;
              return (
                <article key={announcement.id} className={`${announcement.isRead ? "bg-[#101C3A]" : "bg-[#19395a]"} transition hover:bg-[#20345b]`}>
                  <button type="button" onClick={() => void openAnnouncement(announcement)} className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left">
                    <span className="min-w-0"><span className="flex items-center gap-2 font-semibold text-[#F4F6FA]"><span className={`h-2 w-2 shrink-0 rounded-full ${announcement.isRead ? "bg-transparent" : "bg-[#00D9F5]"}`} />{announcement.title}</span><span className="mt-1 block text-xs text-[#a9bdd8]">{new Date(announcement.createdAt).toLocaleString()}</span></span>
                    <span className="flex shrink-0 items-center gap-2"><span className="charis-announcement-status rounded-full bg-[#00D9F5] px-2.5 py-1 text-[0.6rem] font-bold tracking-wide">{announcement.isRead ? "READ" : "NEW"}</span><ChevronDown className={`h-4 w-4 text-[#a9bdd8] transition ${expanded ? "rotate-180" : ""}`} /></span>
                  </button>
                  {expanded && <div className="border-t border-white/10 px-4 pb-4 pt-3"><p className="whitespace-pre-wrap break-words text-sm leading-6 text-[#dce7f6]">{announcement.message}</p><div className="mt-4 flex items-center gap-2"><button type="button" onClick={() => void reactToAnnouncement(announcement, "like")} disabled={busy !== ""} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${announcement.currentReaction === "like" ? "border-[#00D9F5] bg-[#00D9F5] text-[#101C3A]" : "border-white/15 bg-[#16294d] text-[#dce7f6] hover:border-cyan-300/60"}`}><ThumbsUp className="h-3.5 w-3.5" />{announcement.reactionCounts.like}</button><button type="button" onClick={() => void reactToAnnouncement(announcement, "love")} disabled={busy !== ""} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${announcement.currentReaction === "love" ? "border-rose-300 bg-rose-300 text-[#101C3A]" : "border-white/15 bg-[#16294d] text-[#dce7f6] hover:border-rose-300/60"}`}><Heart className="h-3.5 w-3.5" />{announcement.reactionCounts.love}</button></div></div>}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
