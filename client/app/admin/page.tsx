"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDownToLine, BarChart3, Coffee, FileText, ImagePlus, LogOut, Menu, MessageCircle, Megaphone, Pencil, Plus, Save, Settings2, Trash2, Users, Wallet, X } from "lucide-react";
import { ComponentType, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { api, downloadWeeklyReport } from "@/lib/api";
import { AdminAnnouncement, ContactMessage, Issue, ManagedLeader, ManagedTestimonial, PublicContent, Sale, SiteContent, User } from "@/lib/types";
import { IssueAttachmentPreview } from "@/components/issue-attachment";
import { ThemeToggle } from "@/components/theme-toggle";

type DayTotal = { day: string; cups: number; revenue: number };
type ReportRange = "week" | "lastWeek" | "month" | "lastMonth" | "year" | "lastYear";
type WeeklyData = { from: string; to: string; range?: ReportRange; days: DayTotal[]; sales: Sale[]; cups: number; revenue: number };
type AdminData = { week: WeeklyData; members: User[]; teaPrice: number };
const inputClass = "rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus:border-blue-500 focus:outline-none";
type ContentTab = "site" | "leaders" | "testimonials";
type ContentDraft = { name: string; role: string; quote?: string; sortOrder: string; imageData?: string; imageUrl?: string };

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function AdminPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<User | null>(null);
  const [date, setDate] = useState("");
  const [reportRange, setReportRange] = useState<ReportRange>("week");
  const [data, setData] = useState<AdminData | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [teaPrice, setTeaPrice] = useState("15");
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementMessage, setAnnouncementMessage] = useState("");
  const [announcementError, setAnnouncementError] = useState("");
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [issueRefreshError, setIssueRefreshError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("sales-summary");
  const [memberSalesPayment, setMemberSalesPayment] = useState<"all" | "paid" | "loan">("all");
  const [contentTab, setContentTab] = useState<ContentTab>("site");
  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);
  const [leaders, setLeaders] = useState<ManagedLeader[]>([]);
  const [testimonials, setTestimonials] = useState<ManagedTestimonial[]>([]);
  const [contentDraft, setContentDraft] = useState<ContentDraft>({ name: "", role: "", quote: "", sortOrder: "0" });
  const [editingContentId, setEditingContentId] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [memberMessage, setMemberMessage] = useState("");
  const [editingMemberId, setEditingMemberId] = useState("");
  const [memberEdit, setMemberEdit] = useState({ name: "", email: "", role: "member" as User["role"] });
  const knownIssueIds = useRef(new Set<string>());

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { user } = await api<{ user: User }>("/me");
        if (!active) return;
        if (user.role !== "admin") {
          router.replace("/dashboard");
          return;
        }
        setAdmin(user);
        setDate(today());
      } catch {
        if (active) router.replace("/login");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    if (!admin || !date) return;
    let active = true;
    async function loadData() {
      try {
        const [summary, issueData, contactData, contentData, announcementData] = await Promise.all([
          api<AdminData>(`/admin/weekly?date=${encodeURIComponent(date)}&range=${reportRange}`),
          api<{ issues: Issue[] }>("/issues"),
          api<{ messages: ContactMessage[] }>("/admin/contact-messages"),
          api<PublicContent>("/admin/content"),
          api<{ announcements: AdminAnnouncement[] }>("/admin/announcements"),
        ]);
        if (!active) return;
        setData(summary);
        setTeaPrice(String(summary.teaPrice));
        setIssues(issueData.issues);
        knownIssueIds.current = new Set(issueData.issues.map((issue) => issue.id));
        setContactMessages(contactData.messages);
        setReplies(Object.fromEntries(issueData.issues.map((issue) => [issue.id, issue.reply || ""])));
        setSiteContent(contentData.site);
        setLeaders(contentData.leaders);
        setTestimonials(contentData.testimonials);
        setAnnouncements(announcementData.announcements);
      } catch (error) {
        if (active) toast.error(error instanceof Error ? error.message : "Could not load the dashboard.");
      }
    }
    void loadData();
    return () => { active = false; };
  }, [admin, date, reportRange]);

  useEffect(() => {
    if (!admin) return;
    let active = true;
    const timer = window.setInterval(async () => {
      try {
        const [issueResult, contactResult, announcementResult] = await Promise.all([
          api<{ issues: Issue[] }>("/issues"),
          api<{ messages: ContactMessage[] }>("/admin/contact-messages"),
          api<{ announcements: AdminAnnouncement[] }>("/admin/announcements"),
        ]);
        if (active) {
          const newMemberMessage = issueResult.issues.find((issue) => !issue.adminSeenAt && !knownIssueIds.current.has(issue.id));
          if (newMemberMessage) toast.info(`New message from ${newMemberMessage.userName}.`);
          knownIssueIds.current = new Set(issueResult.issues.map((issue) => issue.id));
          setIssues(issueResult.issues);
          setContactMessages(contactResult.messages);
          setAnnouncements(announcementResult.announcements);
          setReplies((current) => Object.fromEntries(issueResult.issues.map((issue) => [issue.id, current[issue.id] ?? issue.reply ?? ""])));
          setIssueRefreshError("");
        }
      } catch (error) {
        if (active) setIssueRefreshError(error instanceof Error ? error.message : "Could not refresh member messages.");
      }
    }, 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [admin]);

  const pendingCount = useMemo(() => issues.filter((issue) => !issue.adminSeenAt).length, [issues]);
  const selectedMemberIssues = useMemo(() => issues.filter((issue) => issue.userId === selectedMemberId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)), [issues, selectedMemberId]);
  const unreadContactCount = useMemo(() => contactMessages.filter((message) => !message.readAt).length, [contactMessages]);
  const memberSalesRows = useMemo(() => (data?.week.sales || []).flatMap((sale) => {
    const entries = sale.familyEntries?.length ? sale.familyEntries : [{ familyName: "Daily tea service", cups: sale.cups, paymentStatus: "paid" as const, loanPaid: false }];
    return entries.filter((entry) => memberSalesPayment === "all" || entry.paymentStatus === memberSalesPayment).map((entry, index) => ({ ...entry, sale, rowId: `${sale.id}-${index}` }));
  }), [data, memberSalesPayment]);
  const reportFamilyRows = useMemo(() => (data?.week.sales || []).flatMap((sale) => {
    const entries = sale.familyEntries?.length ? sale.familyEntries : [{ familyName: "Daily tea service", cups: sale.cups, paymentStatus: "paid" as const, loanPaid: false }];
    return entries.map((entry, index) => ({ ...entry, sale, entryIndex: index, rowId: `${sale.id}-report-${index}` }));
  }), [data]);

  function beginMemberEdit(member: User) {
    setEditingMemberId(member.id);
    setMemberEdit({ name: member.name, email: member.email, role: member.role });
  }

  async function saveMember(member: User) {
    setBusy(member.id);
    try {
      const { user } = await api<{ user: User }>(`/admin/members/${member.id}`, { method: "PATCH", body: JSON.stringify(memberEdit) });
      setData((current) => current ? { ...current, members: current.members.map((item) => item.id === user.id ? user : item) } : current);
      setEditingMemberId("");
      toast.success("Member account updated.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not update this member."); }
    finally { setBusy(""); }
  }

  async function removeMember(member: User) {
    if (!window.confirm(`Remove ${member.name}'s account and their records?`)) return;
    setBusy(member.id);
    try {
      await api(`/admin/members/${member.id}`, { method: "DELETE" });
      setData((current) => current ? { ...current, members: current.members.filter((item) => item.id !== member.id) } : current);
      setIssues((current) => current.filter((issue) => issue.userId !== member.id));
      if (selectedMemberId === member.id) setSelectedMemberId("");
      toast.success("Member removed.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not remove this member."); }
    finally { setBusy(""); }
  }

  async function sendMemberMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedMemberId || !memberMessage.trim()) return;
    setBusy("member-message");
    try {
      const { issue } = await api<{ issue: Issue }>("/admin/messages", { method: "POST", body: JSON.stringify({ memberId: selectedMemberId, message: memberMessage }) });
      setIssues((current) => [...current, issue]);
      setMemberMessage("");
      toast.success("Message sent to the member.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not send the message."); }
    finally { setBusy(""); }
  }

  async function markAdminFamilyPaid(row: typeof reportFamilyRows[number]) {
    setBusy(row.rowId);
    try {
      const { sale } = await api<{ sale: Sale }>(`/admin/sales/${row.sale.id}/family/${row.entryIndex}/paid`, { method: "PATCH" });
      setData((current) => current ? { ...current, week: { ...current.week, sales: current.week.sales.map((item) => item.id === sale.id ? sale : item) } } : current);
      toast.success(`${row.familyName} is now marked as paid.`);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not update this family payment."); }
    finally { setBusy(""); }
  }

  function messageLeader(userId: string) {
    setSelectedMemberId(userId);
    setActiveSection("member-messages");
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  async function selectMember(memberId: string) {
    setSelectedMemberId(memberId);
    const unread = issues.filter((issue) => issue.userId === memberId && !issue.adminSeenAt);
    if (!unread.length) return;
    const seenAt = new Date().toISOString();
    setIssues((current) => current.map((issue) => issue.userId === memberId ? { ...issue, adminSeenAt: seenAt } : issue));
    await Promise.all(unread.map((issue) => api(`/admin/issues/${issue.id}/seen`, { method: "PATCH" }).catch(() => undefined)));
  }

  async function savePrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("price");
    try {
      const result = await api<{ teaPrice: number }>("/settings", { method: "PATCH", body: JSON.stringify({ teaPrice: Number(teaPrice) }) });
      setTeaPrice(String(result.teaPrice));
      toast.success("Tea price updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the tea price.");
    } finally {
      setBusy("");
    }
  }

  async function publishAnnouncement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy("announcement");
    setAnnouncementError("");
    try {
      await api("/announcements", {
        method: "POST",
        body: JSON.stringify({ title: announcementTitle, message: announcementMessage }),
      });
      setAnnouncementTitle("");
      setAnnouncementMessage("");
      const refreshed = await api<{ announcements: AdminAnnouncement[] }>("/admin/announcements");
      setAnnouncements(refreshed.announcements);
      toast.success("Announcement sent to all members.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not publish the announcement.";
      setAnnouncementError(message);
      toast.error(message);
    } finally {
      setBusy("");
    }
  }

  function readImage(file: File) {
    if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
      toast.error("Use a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Images must be 5 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setContentDraft((current) => ({ ...current, imageData: String(reader.result || "") }));
    reader.readAsDataURL(file);
  }

  function startEditContent(item: ManagedLeader | ManagedTestimonial) {
    setEditingContentId(item.id);
    setContentDraft({ name: item.name, role: item.role, quote: "quote" in item ? item.quote : "", sortOrder: String(item.sortOrder), imageUrl: item.imageUrl });
  }

  function resetContentDraft() {
    setEditingContentId("");
    setContentDraft({ name: "", role: "", quote: "", sortOrder: "0" });
  }

  async function saveManagedContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isTestimonial = contentTab === "testimonials";
    if (contentTab === "site") {
      if (!siteContent) return;
      setBusy("site-content");
      try {
        const { site } = await api<{ site: SiteContent }>("/admin/content/site", { method: "PATCH", body: JSON.stringify(siteContent) });
        setSiteContent(site);
        toast.success("Website content updated.");
      } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save website content."); }
      finally { setBusy(""); }
      return;
    }
    if (!contentDraft.name.trim() || !contentDraft.role.trim() || (isTestimonial && !contentDraft.quote?.trim())) return;
    setBusy("managed-content");
    try {
      const payload = { ...contentDraft, sortOrder: Number(contentDraft.sortOrder) || 0 };
      const path = isTestimonial ? "/admin/testimonials" : "/admin/leaders";
      const result = await api<{ leader?: ManagedLeader; testimonial?: ManagedTestimonial }>(editingContentId ? `${path}/${editingContentId}` : path, { method: editingContentId ? "PATCH" : "POST", body: JSON.stringify(payload) });
      if (isTestimonial && result.testimonial) setTestimonials((current) => editingContentId ? current.map((item) => item.id === result.testimonial!.id ? result.testimonial! : item) : [...current, result.testimonial!]);
      if (!isTestimonial && result.leader) setLeaders((current) => editingContentId ? current.map((item) => item.id === result.leader!.id ? result.leader! : item) : [...current, result.leader!]);
      resetContentDraft();
      toast.success(`${isTestimonial ? "Testimonial" : "Leader"} saved.`);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save this item."); }
    finally { setBusy(""); }
  }

  async function deleteManagedContent(id: string, kind: "leaders" | "testimonials") {
    if (!window.confirm(`Delete this ${kind === "leaders" ? "leader" : "testimonial"}?`)) return;
    setBusy(id);
    try {
      await api(`/admin/${kind}/${id}`, { method: "DELETE" });
      if (kind === "leaders") setLeaders((current) => current.filter((item) => item.id !== id));
      else setTestimonials((current) => current.filter((item) => item.id !== id));
      if (editingContentId === id) resetContentDraft();
      toast.success("Item deleted.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not delete this item."); }
    finally { setBusy(""); }
  }

  async function markContactAsRead(message: ContactMessage) {
    if (message.readAt) return;
    setBusy(message.id);
    try {
      const result = await api<{ message: ContactMessage }>(`/admin/contact-messages/${message.id}/read`, { method: "PATCH" });
      setContactMessages((current) => current.map((item) => item.id === result.message.id ? result.message : item));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the contact message.");
    } finally {
      setBusy("");
    }
  }

  async function reply(issue: Issue) {
    setBusy(issue.id);
    try {
      const { issue: updated } = await api<{ issue: Issue }>(`/issues/${issue.id}`, {
        method: "PATCH",
        body: JSON.stringify({ reply: replies[issue.id] || "" }),
      });
      setIssues((current) => current.map((item) => item.id === updated.id ? updated : item));
      setReplies((current) => ({ ...current, [issue.id]: "" }));
      toast.success("Message successfully sent.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send your reply.");
    } finally {
      setBusy("");
    }
  }

  async function downloadReport() {
    setBusy("report");
    try {
      await downloadWeeklyReport(date, reportRange);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not download the report.");
    } finally {
      setBusy("");
    }
  }

  async function signOut() {
    try {
      await api("/auth/logout", { method: "POST" });
      router.replace("/login");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign out.");
    }
  }

  function openAdminSection(id: string) {
    setActiveSection(id);
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  if (loading || !admin || !data) return <main className="flex min-h-screen items-center justify-center bg-[#f2f8fc] text-slate-600">Opening CHARIS dashboard…</main>;

  return (
    <main className="charis-dashboard-shell charis-page-enter min-h-screen bg-[#f2f8fc] px-4 py-6 sm:px-6 lg:px-0 lg:py-0">
      <div className="mx-auto w-full max-w-7xl lg:max-w-none lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden h-fit rounded-3xl border border-blue-100 bg-[#08294d] p-4 text-white shadow-xl shadow-blue-950/10 lg:sticky lg:top-0 lg:min-h-screen lg:rounded-none lg:border-y-0 lg:border-l-0 lg:border-r-blue-950/30 lg:block">
          <Link href="/" className="mb-8 flex items-center gap-3 px-3 pt-2"><span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-white shadow-[0_0_18px_rgba(0,217,245,0.22)]"><Image src="https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548137/charis/migrated/100cmx100cm-blue.png" alt="FOCUS JIT logo" fill sizes="40px" className="object-contain p-0.5" /></span><span><span className="block text-sm font-black tracking-[0.16em]">CHARIS</span><span className="text-xs text-blue-200">Admin workspace</span></span></Link>
          <p className="px-3 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-blue-300">Management</p>
          <nav className="mt-3 space-y-1" aria-label="Admin navigation">
            {([["Overview", "sales-summary", BarChart3], ["Publish update", "announcements", Megaphone], ["Weekly report", "weekly-report", FileText], ["Member sales", "member-sales", Coffee], ["Members", "members", Users], ["Website content", "website-content", ImagePlus], ["Tea price", "tea-price-section", Settings2], ["Member messages", "member-messages", MessageCircle], ["Contact messages", "contact-messages", MessageCircle]] as [string, string, ComponentType<{ className?: string }>][]) .map(([label, id, Icon]) => <a key={id} href={`#${id}`} onClick={(event) => { event.preventDefault(); openAdminSection(id); }} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${activeSection === id ? "bg-[#00D9F5] text-[#101C3A] shadow-lg shadow-cyan-400/20" : "text-blue-100 hover:bg-white/10 hover:text-white"}`}><Icon className="h-4 w-4" />{label}</a>)}
          </nav>
          <div className="mt-8 border-t border-white/10 pt-4"><Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-blue-100 hover:bg-white/10 hover:text-white">Home page</Link><button type="button" onClick={() => void signOut()} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-blue-100 hover:bg-white/10 hover:text-white"><LogOut className="h-4 w-4" /> Sign out</button></div>
        </aside>
        <div className="min-w-0 lg:p-6">
        <header className="sticky top-3 z-30 mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] border border-blue-100 bg-white p-4 shadow-lg shadow-blue-950/10 sm:top-4 sm:p-5">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Open admin menu" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-200 bg-white text-blue-800 shadow-sm transition hover:bg-blue-50 md:hidden"><Menu className="h-5 w-5" /></button>
            <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#17649b]">CHARIS admin</p><h1 className="mt-1 text-xl font-black sm:text-2xl">Welcome, {admin.name}</h1></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-3 md:flex"><ThemeToggle showLabel={false} className="text-slate-700" /><Link href="/" className="text-sm font-medium text-slate-600 hover:text-[#17649b]">Home</Link><button onClick={signOut} className="inline-flex items-center gap-2 rounded-full bg-[#17649b] px-4 py-2 text-sm font-semibold text-white"><LogOut className="h-4 w-4" /> Sign out</button></div>
            <div className="md:hidden"><ThemeToggle showLabel={false} className="text-slate-700" /></div>
          </div>
        </header>
        {menuOpen && (
          <div className="fixed inset-0 z-[100] md:hidden">
            <button type="button" aria-label="Close admin menu" onClick={() => setMenuOpen(false)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
            <aside role="dialog" aria-modal="true" aria-labelledby="admin-menu-title" className="charis-drawer-in absolute left-0 top-0 flex h-dvh w-[min(23rem,90vw)] flex-col border-r border-blue-100 bg-white p-5 shadow-2xl" style={{ paddingTop: "max(1.25rem, env(safe-area-inset-top))", paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
              <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">CHARIS dashboard</p><h2 id="admin-menu-title" className="mt-1 text-xl font-black">{admin.name}</h2></div><button type="button" aria-label="Close admin menu" onClick={() => setMenuOpen(false)} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/15"><X className="h-5 w-5" /></button></div>
              <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto">
                {[["Publish update", "#announcements"], ["Weekly report", "#weekly-report"], ["Sales summary", "#sales-summary"], ["Member sales", "#member-sales"], ["Members", "#members"], ["Website content", "#website-content"], ["Tea price", "#tea-price-section"], ["Member messages", "#member-messages"], ["Contact messages", "#contact-messages"]].map(([label, href]) => (
                  <a key={href} href={href} onClick={(event) => { event.preventDefault(); setMenuOpen(false); openAdminSection(href.slice(1)); }} className="charis-drawer-link flex min-h-12 items-center rounded-xl px-4 text-sm font-semibold">{label}</a>
                ))}
                <Link href="/" onClick={() => setMenuOpen(false)} className="charis-drawer-link flex min-h-12 items-center rounded-xl px-4 text-sm font-semibold">Home page</Link>
              </nav>
              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between gap-4"><span className="text-sm font-semibold text-slate-600">Appearance</span><ThemeToggle showLabel={false} className="text-slate-700" /></div>
                <button type="button" onClick={() => void signOut()} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#17649b] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#124e7a]"><LogOut className="h-4 w-4" /> Sign out</button>
              </div>
            </aside>
          </div>
        )}

        <section id="website-content" className={`${activeSection === "website-content" ? "" : "hidden"} mb-6 scroll-mt-6 rounded-3xl border border-blue-200 bg-white p-5 shadow-sm sm:p-7`}>
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">Public website</p><h2 className="mt-1 text-2xl font-black">Manage CHARIS content</h2><p className="mt-1 text-sm text-slate-600">Edit landing-page copy and manage the images, names, and roles shown publicly.</p></div><div className="flex rounded-xl bg-slate-100 p-1"><button type="button" onClick={() => { setContentTab("site"); resetContentDraft(); }} className={`rounded-lg px-3 py-2 text-xs font-bold ${contentTab === "site" ? "bg-white text-blue-800 shadow-sm" : "text-slate-500"}`}>Website copy</button><button type="button" onClick={() => { setContentTab("leaders"); resetContentDraft(); }} className={`rounded-lg px-3 py-2 text-xs font-bold ${contentTab === "leaders" ? "bg-white text-blue-800 shadow-sm" : "text-slate-500"}`}>Leaders</button><button type="button" onClick={() => { setContentTab("testimonials"); resetContentDraft(); }} className={`rounded-lg px-3 py-2 text-xs font-bold ${contentTab === "testimonials" ? "bg-white text-blue-800 shadow-sm" : "text-slate-500"}`}>Testimonials</button></div></div>
          {contentTab === "site" && siteContent && <form onSubmit={saveManagedContent} className="mt-6 grid gap-4 md:grid-cols-2">{([ ["heroTag", "Hero label"], ["heroTitle", "Hero title"], ["heroDescription", "Hero description"], ["aboutEyebrow", "About label"], ["aboutTitle", "About title"], ["aboutText", "About text"], ["purposeEyebrow", "Purpose label"], ["purposeTitle", "Purpose title"], ["purposeText", "Purpose text"], ["footerText", "Footer text"] ] as [keyof SiteContent, string][]).map(([key, label]) => <label key={key} className={key.toLowerCase().includes("description") || key.toLowerCase().includes("text") ? "md:col-span-2" : ""}><span className="mb-1 block text-sm font-semibold">{label}</span>{key.toLowerCase().includes("description") || key.toLowerCase().includes("text") ? <textarea rows={3} value={siteContent[key]} onChange={(event) => setSiteContent({ ...siteContent, [key]: event.target.value })} className={`${inputClass} w-full`} /> : <input value={siteContent[key]} onChange={(event) => setSiteContent({ ...siteContent, [key]: event.target.value })} className={`${inputClass} w-full`} />}</label>)}<div className="md:col-span-2"><button disabled={busy === "site-content"} className="charis-action-primary inline-flex items-center gap-2 px-5 py-3"><Save className="h-4 w-4" />{busy === "site-content" ? "Saving…" : "Save website copy"}</button></div></form>}
          {contentTab !== "site" && <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"><form onSubmit={saveManagedContent} className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center justify-between"><h3 className="font-bold">{editingContentId ? "Edit item" : "Add item"}</h3>{editingContentId && <button type="button" onClick={resetContentDraft} className="text-xs font-semibold text-blue-700">Cancel</button>}</div><div className="mt-4 space-y-3"><label className="block"><span className="mb-1 block text-sm font-semibold">Name</span><input required value={contentDraft.name} onChange={(event) => setContentDraft({ ...contentDraft, name: event.target.value })} className={`${inputClass} w-full`} /></label><label className="block"><span className="mb-1 block text-sm font-semibold">Role</span><input required value={contentDraft.role} onChange={(event) => setContentDraft({ ...contentDraft, role: event.target.value })} className={`${inputClass} w-full`} /></label>{contentTab === "testimonials" && <label className="block"><span className="mb-1 block text-sm font-semibold">Message</span><textarea required rows={4} value={contentDraft.quote || ""} onChange={(event) => setContentDraft({ ...contentDraft, quote: event.target.value })} className={`${inputClass} w-full`} /></label>}<label className="block"><span className="mb-1 block text-sm font-semibold">Display order</span><input type="number" min={0} value={contentDraft.sortOrder} onChange={(event) => setContentDraft({ ...contentDraft, sortOrder: event.target.value })} className={`${inputClass} w-full`} /></label><div><span className="mb-1 block text-sm font-semibold">Picture</span><label htmlFor="managed-picture" className="charis-action-secondary inline-flex w-full cursor-pointer items-center justify-center gap-2 px-4 py-3 text-sm"><ImagePlus className="h-4 w-4" />Choose picture</label><input id="managed-picture" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; if (file) readImage(file); }} className="sr-only" />{contentDraft.imageData && <p className="mt-2 text-xs font-semibold text-emerald-700">New picture ready to upload.</p>}{contentDraft.imageUrl && !contentDraft.imageData && <p className="mt-2 text-xs text-slate-500">Current picture will remain unless replaced.</p>}</div><button disabled={busy === "managed-content"} className="charis-action-primary inline-flex items-center gap-2 px-5 py-3"><Plus className="h-4 w-4" />{busy === "managed-content" ? "Saving…" : editingContentId ? "Save changes" : `Add ${contentTab === "leaders" ? "leader" : "testimonial"}`}</button></div></form><div className="space-y-3">{(contentTab === "leaders" ? leaders : testimonials).map((item) => <article key={item.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3"><div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">{item.imageUrl ? <Image src={item.imageUrl} alt="" fill sizes="56px" className="object-cover" /> : <ImagePlus className="m-4 h-6 w-6 text-slate-400" />}</div><div className="min-w-0 flex-1"><p className="truncate font-bold">{item.name}</p><p className="truncate text-sm text-slate-500">{item.role}</p></div><button type="button" onClick={() => startEditContent(item)} className="rounded-lg p-2 text-blue-700 hover:bg-blue-50" aria-label={`Edit ${item.name}`}><Pencil className="h-4 w-4" /></button><button type="button" onClick={() => void deleteManagedContent(item.id, contentTab)} disabled={busy === item.id} className="rounded-lg p-2 text-red-700 hover:bg-red-50" aria-label={`Delete ${item.name}`}><Trash2 className="h-4 w-4" /></button></article>)}</div></div>}
        </section>

        <section id="announcements" className={`${activeSection === "announcements" ? "" : "hidden"} charis-card-enter mb-6 scroll-mt-6 rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-5 shadow-sm sm:p-7`}>
          <div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">Reach the whole fellowship</p><h2 className="mt-1 text-2xl font-black">Send an announcement</h2><p className="mt-1 text-sm text-slate-600">All registered members will receive it in their announcement notifications.</p></div>
          <form onSubmit={publishAnnouncement} className="mt-5 grid gap-4 md:grid-cols-[0.8fr_1.2fr_auto] md:items-end">
            <div><label htmlFor="announcement-title" className="mb-2 block text-sm font-medium">Title</label><input id="announcement-title" required minLength={3} maxLength={120} value={announcementTitle} onChange={(event) => setAnnouncementTitle(event.target.value)} className={`${inputClass} w-full`} /></div>
            <div><label htmlFor="announcement-message" className="mb-2 block text-sm font-medium">Message</label><textarea id="announcement-message" required minLength={3} maxLength={4000} rows={2} value={announcementMessage} onChange={(event) => setAnnouncementMessage(event.target.value)} className={`${inputClass} w-full`} /></div>
            <button disabled={busy === "announcement"} className="charis-action-primary px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-50">{busy === "announcement" ? "Sending…" : "Send announcement"}</button>
          </form>
          {announcementError && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{announcementError}</p>}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3"><div><h3 className="font-bold">Announcement engagement</h3><p className="mt-1 text-xs text-slate-500">See who has opened each announcement and how the fellowship reacted.</p></div><span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-900">Live totals</span></div>
            <div className="mt-4 space-y-3">
              {announcements.length === 0 && <p className="text-sm text-slate-500">No announcements have been published yet.</p>}
              {announcements.map((announcement) => <article key={announcement.id} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h4 className="font-bold">{announcement.title}</h4><p className="mt-1 text-xs text-slate-500">{new Date(announcement.createdAt).toLocaleString()}</p></div><div className="flex flex-wrap gap-2 text-xs font-bold"><span className="rounded-full bg-blue-100 px-2.5 py-1 text-blue-900">{announcement.readByCount} read</span><span className="rounded-full bg-cyan-100 px-2.5 py-1 text-cyan-900">👍 {announcement.reactionCounts.like}</span><span className="rounded-full bg-rose-100 px-2.5 py-1 text-rose-900">♥ {announcement.reactionCounts.love}</span></div></div><p className="mt-3 line-clamp-2 text-sm text-slate-600">{announcement.message}</p><div className="mt-4 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2"><div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Readers</p>{announcement.readers.length ? <div className="mt-2 space-y-1">{announcement.readers.map((reader) => <p key={reader.id} className="text-sm font-semibold text-slate-700">{reader.name}<span className="ml-2 text-xs font-normal text-slate-500">{reader.email}</span></p>)}</div> : <p className="mt-2 text-sm text-slate-500">No members have opened it yet.</p>}</div><div><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Reactions</p>{announcement.reactions.length ? <div className="mt-2 space-y-1">{announcement.reactions.map((reaction) => <p key={`${reaction.userId}-${reaction.type}`} className="text-sm font-semibold text-slate-700">{reaction.type === "love" ? "❤️" : "👍"} {reaction.userName}<span className="ml-2 text-xs font-normal capitalize text-slate-500">{reaction.type}</span></p>)}</div> : <p className="mt-2 text-sm text-slate-500">No reactions yet.</p>}</div></div></article>)}
            </div>
          </div>
        </section>

        <section id="weekly-report" className={`${activeSection === "weekly-report" ? "" : "hidden"} mb-6 scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7`}>
          <div className="flex flex-wrap items-start justify-between gap-5"><div><p className="text-sm font-bold uppercase tracking-[0.18em] text-[#17649b]">Reports and analytics</p><h2 className="mt-1 text-2xl font-black">Tea service report</h2><p className="mt-1 text-sm text-slate-500">Review the period, inspect daily entries, or download the report.</p></div><button onClick={downloadReport} disabled={busy === "report"} className="charis-action-primary inline-flex items-center gap-2 px-5 py-3 disabled:cursor-not-allowed disabled:opacity-50"><ArrowDownToLine className="h-4 w-4" />{busy === "report" ? "Creating…" : "Download report"}</button></div>
          <div className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[220px_220px_1fr] sm:items-end"><label><span className="mb-2 block text-sm font-semibold">Report period</span><select value={reportRange} onChange={(event) => setReportRange(event.target.value as ReportRange)} className={`${inputClass} w-full`}><option value="week">This week</option><option value="lastWeek">Last week</option><option value="month">This month</option><option value="lastMonth">Last month</option><option value="year">This year</option><option value="lastYear">Last year</option></select></label><label><span className="mb-2 block text-sm font-semibold">Reference date</span><input id="week-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} className={`${inputClass} w-full`} /></label><div className="text-sm text-slate-600"><p className="font-semibold">Showing</p><p className="mt-1">{data.week.from} – {data.week.to}</p></div></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl bg-[#f2f8fc] p-4"><p className="text-sm text-slate-500">Total cups</p><p className="mt-1 text-2xl font-black">{data.week.cups.toLocaleString()}</p></div><div className="rounded-2xl bg-[#f2f8fc] p-4"><p className="text-sm text-slate-500">Total revenue</p><p className="mt-1 text-2xl font-black">ETB {data.week.revenue.toLocaleString()}</p></div><div className="rounded-2xl bg-[#f2f8fc] p-4"><p className="text-sm text-slate-500">Entries</p><p className="mt-1 text-2xl font-black">{data.week.sales.length}</p></div></div>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200"><table className="w-full min-w-[980px] text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 font-semibold">Day</th><th className="px-4 py-3 font-semibold">Leader</th><th className="px-4 py-3 font-semibold">Family</th><th className="px-4 py-3 font-semibold">Cups</th><th className="px-4 py-3 font-semibold">Amount</th><th className="px-4 py-3 font-semibold">Payment</th><th className="px-4 py-3 font-semibold">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{reportFamilyRows.map((row) => <tr key={row.rowId}><td className="px-4 py-3">{row.sale.date}</td><td className="px-4 py-3 font-semibold">{row.sale.day}</td><td className="px-4 py-3">{row.sale.userName}</td><td className="px-4 py-3 font-semibold">{row.familyName}</td><td className="px-4 py-3">{row.cups}</td><td className="px-4 py-3 font-semibold">ETB {(row.cups * row.sale.pricePerCup).toLocaleString()}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.paymentStatus === "paid" ? "bg-cyan-100 text-cyan-900" : "bg-amber-100 text-amber-900"}`}>{row.paymentStatus === "paid" ? "Paid" : "Loan / unpaid"}</span></td><td className="px-4 py-3"><div className="flex items-center gap-2">{row.paymentStatus === "loan" && <button type="button" onClick={() => void markAdminFamilyPaid(row)} disabled={busy === row.rowId} className="charis-action-primary px-3 py-2 text-xs">Mark paid</button>}<button type="button" onClick={() => messageLeader(row.sale.userId)} className="charis-action-secondary px-3 py-2 text-xs">Message leader</button></div></td></tr>)}</tbody></table>{reportFamilyRows.length === 0 && <p className="p-6 text-center text-sm text-slate-500">No family tea records for this period.</p>}</div>
        </section>

        <div id="sales-summary" className={`${activeSection === "sales-summary" ? "" : "hidden"} mb-6 grid scroll-mt-6 gap-4 sm:grid-cols-3`}>
          {[{ icon: Coffee, label: "Cups this week", value: data.week.cups.toLocaleString() }, { icon: Wallet, label: "Tea money this week", value: `ETB ${data.week.revenue.toLocaleString()}` }, { icon: Users, label: "Registered leaders", value: data.members.length.toString() }].map(({ icon: Icon, label, value }, index) =>
            <section key={label} style={{ animationDelay: `${index * 80}ms` }} className="charis-card-enter rounded-2xl border border-slate-200 bg-white p-5"><Icon className="mb-3 h-5 w-5 text-[#17649b]" /><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-black">{value}</p></section>,
          )}
        </div>

        <section id="daily-summary" className={`${activeSection === "sales-summary" ? "" : "hidden"} charis-card-enter mb-6 scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7`}>
          <h2 className="text-xl font-black">Five-day sales summary</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{data.week.days.map((day) => <article key={day.day} className="rounded-2xl bg-[#f2f8fc] p-4"><p className="font-semibold">{day.day}</p><p className="mt-3 text-xl font-black">{day.cups} cups</p><p className="text-sm text-slate-600">ETB {day.revenue.toLocaleString()}</p></article>)}</div>
          <div className="mt-8 rounded-2xl border border-slate-100 bg-slate-50 p-5"><div className="flex items-center justify-between gap-3"><h3 className="font-bold">Cups by service day</h3><span className="text-xs font-semibold text-slate-500">Weekly graph</span></div><div className="mt-5 flex h-44 items-end justify-between gap-3">{data.week.days.map((day) => { const max = Math.max(...data.week.days.map((item) => item.cups), 1); return <div key={day.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-xs font-bold text-slate-600">{day.cups}</span><div className="w-full max-w-12 rounded-t-xl bg-gradient-to-t from-[#17649b] to-[#00D9F5] transition-all" style={{ height: `${Math.max(8, (day.cups / max) * 100)}%` }} /><span className="text-[0.65rem] font-semibold text-slate-500">{day.day.slice(0, 3)}</span></div>; })}</div></div>
        </section>

        <section id="member-sales" className={`${activeSection === "member-sales" ? "" : "hidden"} mb-6 scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7`}>
          <h2 className="text-xl font-black">Who sold tea this week?</h2>
          <p className="mt-1 text-sm text-slate-500">Each entry shows the member, service day, cups sold, and exact money collected.</p>
          <div className="mt-5 flex flex-wrap items-end gap-3"><div><label htmlFor="admin-payment-filter" className="mb-1 block text-xs font-semibold">Payment filter</label><select id="admin-payment-filter" value={memberSalesPayment} onChange={(event) => setMemberSalesPayment(event.target.value as typeof memberSalesPayment)} className={inputClass}><option value="all">All families</option><option value="paid">Paid</option><option value="loan">Outstanding loans</option></select></div></div>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3 font-semibold">Member</th><th className="px-4 py-3 font-semibold">Family</th><th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 font-semibold">Cups</th><th className="px-4 py-3 font-semibold">Amount</th><th className="px-4 py-3 font-semibold">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{memberSalesRows.map((row) => <tr key={row.rowId}><td className="px-4 py-3 font-semibold">{row.sale.userName}</td><td className="px-4 py-3">{row.familyName}</td><td className="px-4 py-3">{row.sale.day} · {row.sale.date}</td><td className="px-4 py-3">{row.cups}</td><td className="px-4 py-3 font-semibold">ETB {(row.cups * row.sale.pricePerCup).toLocaleString()}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.paymentStatus === "paid" ? "bg-cyan-100 text-cyan-900" : "bg-amber-100 text-amber-900"}`}>{row.paymentStatus === "paid" ? "Paid" : "Loan"}</span></td></tr>)}</tbody></table>{memberSalesRows.length === 0 && <p className="p-5 text-sm text-slate-500">No family sales match this filter.</p>}</div>
        </section>

        <div className={`${["members", "tea-price-section", "member-messages", "contact-messages"].includes(activeSection) ? "" : "hidden"} grid gap-6 lg:grid-cols-1`}> 
          <section id="members" className={`${activeSection === "members" ? "" : "hidden"} scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7`}>
            <h2 className="text-xl font-black">Leaders and access</h2>
            <p className="mt-1 text-sm text-slate-500">New accounts are members. Change a role to give someone admin access.</p>
            <div className="mt-5 space-y-3">{data.members.map((member) => <article key={member.id} className="rounded-xl border border-slate-100 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold">{member.name}</p><p className="text-sm text-slate-500">{member.email}</p><span className="mt-2 inline-flex rounded-full bg-cyan-100 px-2.5 py-1 text-xs font-bold text-cyan-900">{member.role}</span></div><div className="flex items-center gap-2"><button type="button" onClick={() => beginMemberEdit(member)} className="charis-action-secondary px-3 py-2 text-xs">Edit</button>{member.id !== admin.id && <button type="button" onClick={() => void removeMember(member)} disabled={busy === member.id} className="rounded-full border border-red-300 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50">Remove</button>}</div></div>{editingMemberId === member.id && <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><label><span className="mb-1 block text-xs font-semibold">Name</span><input value={memberEdit.name} onChange={(event) => setMemberEdit({ ...memberEdit, name: event.target.value })} className={`${inputClass} w-full`} /></label><label><span className="mb-1 block text-xs font-semibold">Email</span><input type="email" value={memberEdit.email} onChange={(event) => setMemberEdit({ ...memberEdit, email: event.target.value })} className={`${inputClass} w-full`} /></label><div className="flex gap-2"><select value={memberEdit.role} disabled={member.id === admin.id} onChange={(event) => setMemberEdit({ ...memberEdit, role: event.target.value as User["role"] })} className={inputClass}><option value="member">Member</option><option value="admin">Admin</option></select><button type="button" onClick={() => void saveMember(member)} disabled={busy === member.id} className="charis-action-primary px-4 py-2 text-xs">Save</button></div></div>}</article>)}</div>
          </section>

          <div className="space-y-6">
            <section id="tea-price-section" className={`${activeSection === "tea-price-section" ? "" : "hidden"} scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7`}>
              <h2 className="text-xl font-black">Tea price</h2>
              <form onSubmit={savePrice} className="mt-4 flex items-end gap-3"><div className="flex-1"><label htmlFor="tea-price" className="mb-2 block text-sm font-medium">Birr per cup</label><input id="tea-price" type="number" min={0.01} max={10000} step="0.01" required value={teaPrice} onChange={(event) => setTeaPrice(event.target.value)} className={`${inputClass} w-full`} /></div><button disabled={busy === "price"} className="charis-action-primary px-5 py-3 disabled:cursor-not-allowed disabled:opacity-50">{busy === "price" ? "Saving…" : "Save price"}</button></form>
            </section>
            <section id="member-messages" className={`${activeSection === "member-messages" ? "" : "hidden"} scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7`}>
              <div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-xl font-black"><MessageCircle className="h-5 w-5 text-[#17649b]" /> Member messages</h2>{pendingCount > 0 && <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold">{pendingCount} new</span>}</div>
              {issueRefreshError && <p role="status" className="mt-3 text-sm text-red-700">{issueRefreshError}</p>}
              <div className="mt-5 grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]"><div className="space-y-2">{data.members.filter((member) => member.role === "member").map((member) => { const count = issues.filter((issue) => issue.userId === member.id && !issue.adminSeenAt).length; return <button key={member.id} type="button" onClick={() => void selectMember(member.id)} className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-3 text-left text-sm font-semibold transition hover:-translate-y-0.5 hover:shadow-md ${selectedMemberId === member.id ? "bg-[#00D9F5] text-[#101C3A] shadow-lg shadow-cyan-400/20" : "bg-slate-50 hover:bg-cyan-50"}`}><span className="min-w-0 truncate">{member.name}</span>{count > 0 && <span className="rounded-full bg-red-500 px-2 py-0.5 text-[0.65rem] font-bold text-white">{count}</span>}</button>; })}</div><div className="flex min-h-[420px] flex-col rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="border-b border-slate-200 pb-3"><p className="font-bold">{data.members.find((member) => member.id === selectedMemberId)?.name || "Select a member"}</p><p className="text-xs text-slate-500">{selectedMemberId ? "Private CHARIS conversation" : "Choose a member from the list"}</p></div><div className="flex-1 space-y-3 overflow-y-auto py-4">{!selectedMemberId && <p className="pt-20 text-center text-sm text-slate-500">Select a member to view messages.</p>}{selectedMemberIssues.map((issue) => <div key={issue.id} className="space-y-2"><div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${issue.senderRole === "admin" ? "ml-auto bg-cyan-100 text-cyan-950" : "bg-white text-slate-800 shadow-sm"}`}><p className="mb-1 text-[0.65rem] font-bold uppercase tracking-wide opacity-60">{issue.senderRole === "admin" ? "You" : issue.userName}</p><p className="whitespace-pre-wrap">{issue.message}</p>{issue.attachment && <IssueAttachmentPreview issueId={issue.id} attachment={issue.attachment} />}<time className="mt-1 block text-right text-[0.65rem] opacity-60">{new Date(issue.createdAt).toLocaleString()}</time></div>{issue.reply && <div className="ml-auto max-w-[85%] rounded-2xl bg-[#20345b] px-3 py-2 text-sm text-white"><p className="mb-1 text-[0.65rem] font-bold uppercase tracking-wide text-cyan-200">Admin reply</p><p className="whitespace-pre-wrap">{issue.reply}</p></div>}</div>)}</div>{selectedMemberId && <form onSubmit={sendMemberMessage} className="flex gap-2 border-t border-slate-200 pt-3"><input value={memberMessage} onChange={(event) => setMemberMessage(event.target.value)} maxLength={2000} className={`${inputClass} min-w-0 flex-1`} placeholder="Write a message…" /><button disabled={busy === "member-message"} className="charis-action-primary shrink-0 cursor-pointer px-4 py-2 text-sm">Send</button></form>}</div></div>
              <div className="hidden">
                {issues.length === 0 && <p className="text-sm text-slate-500">No messages from members.</p>}
                {issues.map((issue) => (
                  <article key={issue.id} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex items-center justify-between gap-3"><p className="font-semibold">{issue.userName}</p><span className="text-xs text-slate-500">{issue.status}</span></div>
                    {issue.message && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{issue.message}</p>}
                    {issue.attachment && <IssueAttachmentPreview issueId={issue.id} attachment={issue.attachment} />}
                    <label htmlFor={`reply-${issue.id}`} className="mb-2 mt-4 block text-xs font-semibold text-slate-600">Reply</label>
                    <textarea id={`reply-${issue.id}`} rows={2} maxLength={2000} value={replies[issue.id] || ""} onChange={(event) => setReplies((current) => ({ ...current, [issue.id]: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-blue-500 focus:outline-none" placeholder="Write a reply…" />
                    <button onClick={() => void reply(issue)} disabled={busy === issue.id} className="charis-action-secondary mt-2 px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50">{busy === issue.id ? "Sending…" : "Send reply"}</button>
                  </article>
                ))}
              </div>
            </section>
            <section id="contact-messages" className={`${activeSection === "contact-messages" ? "" : "hidden"} scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7`}>
              <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black">Website contact messages</h2>{unreadContactCount > 0 && <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">{unreadContactCount} new</span>}</div>
              <div className="mt-5 space-y-3">
                {contactMessages.length === 0 && <p className="text-sm text-slate-500">No website contact messages yet.</p>}
                {contactMessages.map((message) => (
                  <article key={message.id} className={`rounded-2xl border p-4 ${message.readAt ? "border-slate-100 bg-white" : "border-blue-100 bg-blue-50/70"}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-semibold">{message.name}</p><a href={`mailto:${message.email}`} className="text-sm font-medium text-blue-700 hover:underline">{message.email}</a></div><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${message.readAt ? "bg-slate-100 text-slate-600" : "bg-blue-100 text-blue-800"}`}>{message.readAt ? "Read" : "New"}</span></div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{message.message}</p>
                    <div className="mt-3 flex items-center justify-between gap-3"><time className="text-xs text-slate-500" dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString()}</time>{!message.readAt && <button type="button" onClick={() => void markContactAsRead(message)} disabled={busy === message.id} className="text-xs font-semibold text-blue-700 hover:text-blue-900 disabled:opacity-50">{busy === message.id ? "Saving…" : "Mark as read"}</button>}</div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
        </div>
      </div>
    </main>
  );
}
