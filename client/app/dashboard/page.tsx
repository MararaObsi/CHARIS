"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, CheckCheck, Coffee, ImagePlus, LayoutDashboard, LogOut, Menu, Megaphone, MessageCircle, Paperclip, Pencil, Settings2, Trash2, UserRound, Wallet, X } from "lucide-react";
import { ChangeEvent, ComponentType, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { FamilyTeaEntry, Issue, IssueAttachmentUpload, Sale, User } from "@/lib/types";
import { AnnouncementNotifications } from "@/components/announcement-notifications";
import { IssueAttachmentPreview } from "@/components/issue-attachment";
import { ThemeToggle } from "@/components/theme-toggle";

const serviceDays = ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"];
const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 focus:border-blue-500 focus:outline-none";
const maxProfileImageBytes = 400 * 1024;
const maxIssueAttachmentBytes = 3 * 1024 * 1024;

const blankFamilyEntry = (): FamilyTeaEntry => ({ familyName: "", cups: 0, paymentStatus: "paid", loanPaid: false });

async function compressProfileImage(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image.");
  }
  if (file.size > 10 * 1024 * 1024) throw new Error("Choose an image smaller than 10 MB.");

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const loaded = new window.Image();
      loaded.onload = () => resolve(loaded);
      loaded.onerror = () => reject(new Error("The selected image could not be opened."));
      loaded.src = objectUrl;
    });
    if (!image.naturalWidth || !image.naturalHeight) throw new Error("The selected image could not be opened.");
    if (image.naturalWidth * image.naturalHeight > 40000000) throw new Error("Choose an image with smaller dimensions.");
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not process this image.");

    const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    let blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (blob && blob.size > maxProfileImageBytes) {
      const smallerCanvas = document.createElement("canvas");
      smallerCanvas.width = Math.max(1, Math.round(canvas.width * 0.75));
      smallerCanvas.height = Math.max(1, Math.round(canvas.height * 0.75));
      const smallerContext = smallerCanvas.getContext("2d");
      if (!smallerContext) throw new Error("Your browser could not process this image.");
      smallerContext.drawImage(canvas, 0, 0, smallerCanvas.width, smallerCanvas.height);
      blob = await new Promise<Blob | null>((resolve) => smallerCanvas.toBlob(resolve, "image/jpeg", 0.7));
    }
    if (!blob || blob.size > maxProfileImageBytes) throw new Error("The compressed image is too large. Choose a smaller photo.");

    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the selected image."));
      reader.onerror = () => reject(new Error("Could not read the selected image."));
      reader.readAsDataURL(blob);
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function readIssueAttachment(file: File): Promise<IssueAttachmentUpload> {
  if (!isIssueAttachmentType(file.type)) throw new Error("Choose a JPEG, PNG, WebP, or PDF file.");
  if (file.size > maxIssueAttachmentBytes) throw new Error("Attachments must be 3 MB or smaller.");

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the selected file."));
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.readAsDataURL(file);
  });
  return { fileName: file.name, mimeType: file.type, sizeBytes: file.size, dataUrl };
}

function isIssueAttachmentType(type: string): type is IssueAttachmentUpload["mimeType"] {
  return type === "image/jpeg" || type === "image/png" || type === "image/webp" || type === "application/pdf";
}

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function startOfWeek(value: string) {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [teaPrice, setTeaPrice] = useState(15);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState("");
  const [saleForm, setSaleForm] = useState({ date: "", cups: "", note: "", familyEntries: [blankFamilyEntry()] });
  const [issueMessage, setIssueMessage] = useState("");
  const [issueAttachment, setIssueAttachment] = useState<IssueAttachmentUpload | null>(null);
  const [profileName, setProfileName] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [weekStart, setWeekStart] = useState("");
  const [editingIssue, setEditingIssue] = useState("");
  const [editedIssueMessage, setEditedIssueMessage] = useState("");
  const [issueRefreshError, setIssueRefreshError] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);
  const [deletingIssue, setDeletingIssue] = useState<Issue | null>(null);
  const [historyRange, setHistoryRange] = useState<"week" | "month" | "year">("week");
  const [historyPayment, setHistoryPayment] = useState<"all" | "paid" | "loan">("all");
  const [historyToday, setHistoryToday] = useState("");
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard-summary");
  const issueFileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { user: currentUser } = await api<{ user: User }>("/me");
        if (!active) return;
        if (currentUser.role === "admin") {
          router.replace("/admin");
          return;
        }
        setUser(currentUser);
        setProfileName(currentUser.name);
        const [salesData, issuesData, settings] = await Promise.all([
          api<{ sales: Sale[] }>("/sales"),
          api<{ issues: Issue[] }>("/issues"),
          api<{ teaPrice: number }>("/settings"),
        ]);
        if (!active) return;
        setSales(salesData.sales);
        setIssues(issuesData.issues);
        setTeaPrice(settings.teaPrice);
        setSaleForm((current) => ({ ...current, date: today() }));
        const currentDate = today();
        setHistoryToday(currentDate);
        setWeekStart(startOfWeek(currentDate));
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
    if (!user) return;
    let active = true;
    const timer = window.setInterval(async () => {
      try {
        const { issues: latestIssues } = await api<{ issues: Issue[] }>("/issues");
        if (active) {
          setIssues(latestIssues);
          setIssueRefreshError("");
        }
      } catch (error) {
        if (active) setIssueRefreshError(error instanceof Error ? error.message : "Could not refresh message status.");
      }
    }, 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [user]);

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

  const thisWeekSales = useMemo(() => {
    if (!weekStart) return [];
    const from = weekStart;
    const to = new Date(`${from}T00:00:00.000Z`);
    to.setUTCDate(to.getUTCDate() + 5);
    return sales.filter((sale) => sale.date >= from && sale.date <= to.toISOString().slice(0, 10));
  }, [sales, weekStart]);
  const weekCups = useMemo(() => thisWeekSales.reduce((sum, sale) => sum + sale.cups, 0), [thisWeekSales]);
  const weekRevenue = useMemo(() => thisWeekSales.reduce((sum, sale) => sum + sale.total, 0), [thisWeekSales]);
  const weekStats = useMemo(() => serviceDays.map((day) => {
    const daySales = thisWeekSales.filter((sale) => sale.day === day);
    return { day, cups: daySales.reduce((sum, sale) => sum + sale.cups, 0), revenue: daySales.reduce((sum, sale) => sum + sale.total, 0) };
  }), [thisWeekSales]);
  const historyRows = useMemo(() => {
    if (!historyToday) return [];
    const end = new Date(`${historyToday}T23:59:59.000Z`);
    const start = new Date(end);
    if (historyRange === "week") start.setUTCDate(start.getUTCDate() - 6);
    if (historyRange === "month") start.setUTCMonth(start.getUTCMonth() - 1);
    if (historyRange === "year") start.setUTCFullYear(start.getUTCFullYear() - 1);
    return sales.flatMap((sale) => {
      if (sale.date < start.toISOString().slice(0, 10) || sale.date > end.toISOString().slice(0, 10)) return [];
      const entries = sale.familyEntries?.length ? sale.familyEntries : [{ familyName: "Daily tea service", cups: sale.cups, paymentStatus: "paid" as const, loanPaid: false }];
      return entries.filter((entry) => historyPayment === "all" || entry.paymentStatus === historyPayment).map((entry, index) => ({ ...entry, sale, entryIndex: index, rowId: `${sale.id}-${index}` }));
    });
  }, [historyPayment, historyRange, historyToday, sales]);
  const profilePreview = profileImage !== null ? profileImage : user?.profileImage || "";

  function chooseSale(sale: Sale) {
    setEditing(sale.id);
    setSaleForm({ date: sale.date, cups: String(sale.cups), note: sale.note || "", familyEntries: sale.familyEntries?.length ? sale.familyEntries : [blankFamilyEntry()] });
    document.getElementById("sale-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function saveSale(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const path = editing ? `/sales/${editing}` : "/sales";
      const method = editing ? "PATCH" : "POST";
      const familyEntries = saleForm.familyEntries.filter((entry) => entry.familyName.trim());
      const { sale } = await api<{ sale: Sale }>(path, { method, body: JSON.stringify({ ...saleForm, cups: Number(saleForm.cups), familyEntries }) });
      setSales((current) => (editing ? current.map((item) => item.id === sale.id ? sale : item) : [...current, sale]).sort((a, b) => b.date.localeCompare(a.date)));
      setSaleForm({ date: today(), cups: "", note: "", familyEntries: [blankFamilyEntry()] });
      setEditing("");
      toast.success(editing ? "Your sales entry was updated." : "Your tea sales were saved.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your sales.");
    } finally {
      setBusy(false);
    }
  }

  async function markFamilyPaid(sale: Sale, familyIndex: number) {
    if (!sale.familyEntries?.[familyIndex] || sale.familyEntries[familyIndex].paymentStatus !== "loan") return;
    setBusy(true);
    try {
      const familyEntries = sale.familyEntries.map((entry, index) => index === familyIndex ? { ...entry, paymentStatus: "paid" as const, loanPaid: true } : entry);
      const { sale: updatedSale } = await api<{ sale: Sale }>(`/sales/${sale.id}`, { method: "PATCH", body: JSON.stringify({ date: sale.date, cups: sale.cups, note: sale.note, familyEntries }) });
      setSales((current) => current.map((item) => item.id === updatedSale.id ? updatedSale : item));
      toast.success("The family loan was marked as paid.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the family payment.");
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileBusy(true);
    try {
      const body = profileImage === null ? { name: profileName } : { name: profileName, profileImage };
      const { user: updated } = await api<{ user: User }>("/me", { method: "PATCH", body: JSON.stringify(body) });
      setUser(updated);
      setProfileImage(null);
      toast.success("Your profile was updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your profile.");
    } finally {
      setProfileBusy(false);
    }
  }

  async function chooseProfileImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setProfileImage(await compressProfileImage(file));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not process this image.");
    }
  }

  async function sendIssue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (issueMessage.trim().length < 3 && !issueAttachment) {
      toast.error("Write at least three characters or attach a file.");
      return;
    }
    setBusy(true);
    try {
      const { issue } = await api<{ issue: Issue }>("/issues", {
        method: "POST",
        body: JSON.stringify({ message: issueMessage, attachment: issueAttachment }),
      });
      setIssues((current) => [issue, ...current]);
      setIssueMessage("");
      setIssueAttachment(null);
      if (issueFileInput.current) issueFileInput.current.value = "";
      toast.success("Your message was sent to the CHARIS administrator.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send your message.");
    } finally {
      setBusy(false);
    }
  }

  async function chooseIssueAttachment(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setIssueAttachment(await readIssueAttachment(file));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read this attachment.");
    }
  }

  function startIssueEdit(issue: Issue) {
    setEditingIssue(issue.id);
    setEditedIssueMessage(issue.message);
  }

  async function saveIssueEdit(issue: Issue) {
    setBusy(true);
    try {
      const { issue: updated } = await api<{ issue: Issue }>(`/issues/${issue.id}`, {
        method: "PATCH",
        body: JSON.stringify({ message: editedIssueMessage }),
      });
      setIssues((current) => current.map((item) => item.id === updated.id ? updated : item));
      setEditingIssue("");
      setEditedIssueMessage("");
      toast.success("Your message was updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your message.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteIssue(issue: Issue, scope: "me" | "everyone") {
    setBusy(true);
    try {
      await api(`/issues/${issue.id}?scope=${scope}`, { method: "DELETE" });
      setIssues((current) => current.filter((item) => item.id !== issue.id));
      if (editingIssue === issue.id) setEditingIssue("");
      setDeletingIssue(null);
      toast.success(scope === "everyone" ? "Message deleted for everyone." : "Message deleted for you.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete your message.");
    } finally {
      setBusy(false);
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

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordBusy(true);
    try {
      await api("/me/password", { method: "PATCH", body: JSON.stringify(passwordForm) });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast.success("Your password was updated successfully.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update your password.");
    } finally {
      setPasswordBusy(false);
    }
  }

  function openMemberSection(id: string) {
    setActiveSection(id);
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  if (loading || !user) return <main className="flex min-h-screen items-center justify-center bg-[#f2f8fc] text-slate-600">Loading your CHARIS account…</main>;

  return (
    <main className="charis-dashboard-shell charis-page-enter min-h-screen w-full min-w-0 overflow-x-hidden bg-[#f2f8fc] px-4 py-6 text-slate-900 sm:px-6 lg:px-0 lg:py-0">
      <div className="mx-auto w-full min-w-0 max-w-7xl lg:max-w-none lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden h-fit rounded-3xl border border-blue-100 bg-[#08294d] p-4 text-white shadow-xl shadow-blue-950/10 lg:sticky lg:top-0 lg:min-h-screen lg:rounded-none lg:border-y-0 lg:border-l-0 lg:border-r-blue-950/30 lg:block">
          <Link href="/" className="mb-8 flex items-center gap-3 px-3 pt-2"><span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-white shadow-[0_0_18px_rgba(0,217,245,0.22)]"><Image src="https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548137/charis/migrated/100cmx100cm-blue.png" alt="FOCUS JIT logo" fill sizes="40px" className="object-contain p-0.5" /></span><span><span className="block text-sm font-black tracking-[0.16em]">CHARIS</span><span className="text-xs text-blue-200">FOCUS JIT</span></span></Link>
          <p className="px-3 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-blue-300">Workspace</p>
          <nav className="mt-3 space-y-1" aria-label="Member navigation">
            {([["Dashboard", "dashboard-summary", LayoutDashboard], ["Record tea sales", "sale-form", Coffee], ["Sales history", "sales-entries", Wallet], ["Announcements", "announcements", Megaphone], ["Messages", "messages", MessageCircle], ["Your profile", "profile", UserRound], ["Settings", "settings", Settings2]] as [string, string, ComponentType<{ className?: string }>][]) .map(([label, id, Icon]) => <a key={id} href={`#${id}`} onClick={(event) => { event.preventDefault(); openMemberSection(id); }} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${activeSection === id ? "bg-[#00D9F5] text-[#101C3A] shadow-lg shadow-cyan-400/20" : "text-blue-100 hover:bg-white/10 hover:text-white"}`}><Icon className="h-4 w-4" />{label}</a>)}
          </nav>
          <div className="mt-8 border-t border-white/10 pt-4"><Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-blue-100 hover:bg-white/10 hover:text-white">Home page</Link><button type="button" onClick={() => void signOut()} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-blue-100 hover:bg-white/10 hover:text-white"><LogOut className="h-4 w-4" /> Logout</button></div>
        </aside>
        <div className="w-full min-w-0 lg:p-6">
        <header className="sticky top-3 z-30 mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-blue-100 bg-white p-4 shadow-lg shadow-blue-950/10 sm:top-4 sm:p-5">
          <div className="flex items-center gap-3">
            <button type="button" aria-label={menuOpen ? "Close dashboard menu" : "Open dashboard menu"} aria-haspopup="dialog" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-200 bg-white text-blue-800 shadow-sm transition hover:bg-blue-50 sm:hidden">
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          <div className="flex items-center gap-3">
            <div><p className="text-sm font-semibold uppercase tracking-widest text-[#17649b]">FOCUS JIT · CHARIS</p><h1 className="mt-1 text-2xl font-black">Welcome, {user.name}</h1></div>
          </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-3 sm:flex"><ThemeToggle showLabel={false} className="text-slate-700" /><Link href="/" className="text-sm font-medium text-slate-600 hover:text-[#17649b]">Home</Link><button onClick={signOut} className="charis-action-secondary inline-flex items-center gap-2 px-4 py-2 text-sm"><LogOut className="h-4 w-4" /> Logout</button></div>
            <div className="sm:hidden"><ThemeToggle showLabel={false} className="text-slate-700" /></div>
          </div>
        </header>
        {menuOpen && (
          <div className="fixed inset-0 z-[100] sm:hidden">
            <button type="button" aria-label="Close dashboard menu" onClick={() => setMenuOpen(false)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" />
            <aside id="member-mobile-menu" role="dialog" aria-modal="true" aria-labelledby="member-mobile-title" className="charis-drawer-in absolute left-0 top-0 flex h-dvh w-[min(23rem,90vw)] flex-col border-r border-blue-100 bg-white p-5 shadow-2xl" style={{ paddingTop: "max(1.25rem, env(safe-area-inset-top))", paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
              <div className="flex items-center justify-between gap-3">
                <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#17649b]">CHARIS menu</p><h2 id="member-mobile-title" className="mt-1 text-xl font-black">{user.name}</h2></div>
                <button type="button" aria-label="Close dashboard menu" onClick={() => setMenuOpen(false)} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/15"><X className="h-5 w-5" /></button>
              </div>
              <nav aria-label="Member navigation" className="flex-1 space-y-1 overflow-y-auto">
                {[["Home", "/"], ["Dashboard", "#dashboard-summary"], ["Record tea sales", "#sale-form"], ["Sales history", "#sales-entries"], ["Announcements", "#announcements"], ["Messages", "#messages"], ["Your profile", "#profile"], ["Settings", "#settings"]].map(([label, href]) => (
                  <a key={href} href={href} onClick={(event) => { event.preventDefault(); setMenuOpen(false); openMemberSection(href.slice(1)); }} className="charis-drawer-link flex min-h-12 items-center rounded-xl px-4 text-base font-semibold">{label}</a>
                ))}
              </nav>
              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between gap-4"><span className="text-sm font-semibold text-slate-600">Appearance</span><ThemeToggle showLabel={false} className="text-slate-700" /></div>
                <button type="button" onClick={() => void signOut()} className="charis-action-primary flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm"><LogOut className="h-4 w-4" /> Logout</button>
              </div>
            </aside>
          </div>
        )}

        <section id="announcements" className={`${activeSection === "announcements" ? "" : "hidden"} mb-6 scroll-mt-6 rounded-3xl border border-blue-100 bg-white p-5 shadow-sm sm:p-7`}><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#17649b]"><Megaphone className="h-5 w-5" /></span><div><p className="text-sm font-semibold uppercase tracking-widest text-[#17649b]">CHARIS updates</p><h2 className="mt-1 text-xl font-black">Announcements</h2></div></div><div className="mt-5"><AnnouncementNotifications /></div></section>

        <div id="dashboard-summary" className={`${activeSection === "dashboard-summary" ? "" : "hidden"} mb-6 grid scroll-mt-6 gap-4 sm:grid-cols-3`}>
          {[{ icon: Coffee, label: "Cups sold this week", value: weekCups.toLocaleString() }, { icon: Wallet, label: "Your tea sales", value: `ETB ${weekRevenue.toLocaleString()}` }, { icon: MessageCircle, label: "Messages to admin", value: issues.length.toString() }].map(({ icon: Icon, label, value }, index) =>
            <section key={label} style={{ animationDelay: `${index * 80}ms` }} className="charis-card-enter rounded-2xl border border-slate-200 bg-white p-5"><Icon className="mb-3 h-5 w-5 text-[#17649b]" /><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-black">{value}</p></section>,
          )}
        </div>

        <section className={`${activeSection === "dashboard-summary" ? "" : "hidden"} mb-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7`}>
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-widest text-[#17649b]">Your week</p><h2 className="mt-1 text-2xl font-black">Tea service at a glance</h2></div><span className="rounded-full bg-[#e8f3fb] px-4 py-2 text-sm font-semibold text-[#17649b]">{teaPrice} ETB / cup</span></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{weekStats.map((day) => <article key={day.day} className="rounded-2xl bg-[#f2f8fc] p-4"><p className="font-semibold">{day.day}</p><p className="mt-3 text-xl font-black">{day.cups} cups</p><p className="text-sm text-slate-600">ETB {day.revenue.toLocaleString()}</p></article>)}</div>
          <div className="mt-8 rounded-2xl border border-slate-100 bg-slate-50 p-5"><div className="flex items-center justify-between gap-3"><h3 className="font-bold">Your cups by day</h3><span className="text-xs font-semibold text-slate-500">Weekly graph</span></div><div className="mt-5 flex h-40 items-end justify-between gap-3">{weekStats.map((day) => { const max = Math.max(...weekStats.map((item) => item.cups), 1); return <div key={day.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-xs font-bold text-slate-600">{day.cups}</span><div className="w-full max-w-12 rounded-t-xl bg-gradient-to-t from-[#17649b] to-[#00D9F5]" style={{ height: `${Math.max(8, (day.cups / max) * 100)}%` }} /><span className="text-[0.65rem] font-semibold text-slate-500">{day.day.slice(0, 3)}</span></div>; })}</div></div>
        </section>

        <div className={`${activeSection === "sale-form" || activeSection === "sales-entries" ? "" : "hidden"} w-full min-w-0 grid gap-6 lg:grid-cols-2`}>
          <section id="sale-form" className={`${activeSection === "sale-form" ? "" : "hidden"} rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 lg:col-span-2`}>
            <h2 className="text-xl font-black">{editing ? "Edit your tea sales" : "Record tea sales"}</h2>
            <p className="mt-1 text-sm text-slate-500">Revenue is calculated automatically: cups × {teaPrice} ETB.</p>
            <form onSubmit={saveSale} className="mt-5 space-y-4">
              <div><label htmlFor="sale-date" className="mb-2 block text-sm font-medium">Service date</label><input id="sale-date" type="date" required value={saleForm.date} onChange={(event) => setSaleForm({ ...saleForm, date: event.target.value })} className={inputClass} /><p className="mt-1 text-xs text-slate-500">Open: Monday, Tuesday, Thursday, Friday, Saturday.</p></div>
              <div>
                <div className="flex items-center justify-between gap-3"><label className="block text-sm font-semibold">Family tea entries</label><button type="button" onClick={() => setSaleForm((current) => ({ ...current, familyEntries: [...current.familyEntries, blankFamilyEntry()] }))} className="charis-action-secondary px-3 py-1.5 text-xs">+ Add family</button></div>
                <div className="mt-3 space-y-3">
                  {saleForm.familyEntries.map((entry, index) => <div key={`family-${index}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="grid gap-3 sm:grid-cols-[1.4fr_0.7fr_1fr_auto] sm:items-end">
                      <div><label htmlFor={`family-name-${index}`} className="mb-1 block text-xs font-semibold">Family name</label><input id={`family-name-${index}`} required={index === 0} value={entry.familyName} onChange={(event) => setSaleForm((current) => ({ ...current, familyEntries: current.familyEntries.map((item, itemIndex) => itemIndex === index ? { ...item, familyName: event.target.value } : item) }))} className={inputClass} placeholder="Family name" /></div>
                      <div><label htmlFor={`family-cups-${index}`} className="mb-1 block text-xs font-semibold">Cups</label><input id={`family-cups-${index}`} type="number" min={0} step={1} required={index === 0} value={entry.cups || ""} onChange={(event) => setSaleForm((current) => ({ ...current, familyEntries: current.familyEntries.map((item, itemIndex) => itemIndex === index ? { ...item, cups: Number(event.target.value) || 0 } : item) }))} className={inputClass} placeholder="0" /></div>
                      <div><label htmlFor={`family-status-${index}`} className="mb-1 block text-xs font-semibold">Payment</label><select id={`family-status-${index}`} value={entry.paymentStatus} onChange={(event) => setSaleForm((current) => ({ ...current, familyEntries: current.familyEntries.map((item, itemIndex) => itemIndex === index ? { ...item, paymentStatus: event.target.value as FamilyTeaEntry["paymentStatus"], loanPaid: false } : item) }))} className={inputClass}><option value="paid">Paid</option><option value="loan">Loan / unpaid</option></select></div>
                      <button type="button" aria-label={`Remove family entry ${index + 1}`} onClick={() => setSaleForm((current) => ({ ...current, familyEntries: current.familyEntries.length === 1 ? current.familyEntries : current.familyEntries.filter((_, itemIndex) => itemIndex !== index) }))} className="charis-action-secondary px-3 py-2.5 text-xs">Remove</button>
                    </div>
                  </div>)}
                </div>
                <p className="mt-2 text-xs text-slate-500">Total cups: {saleForm.familyEntries.reduce((sum, entry) => sum + entry.cups, 0)} · ETB {saleForm.familyEntries.reduce((sum, entry) => sum + entry.cups, 0) * teaPrice}</p>
              </div>
              <div><label htmlFor="sale-note" className="mb-2 block text-sm font-medium">Note (optional)</label><input id="sale-note" maxLength={500} value={saleForm.note} onChange={(event) => setSaleForm({ ...saleForm, note: event.target.value })} className={inputClass} /></div>
              <div className="flex gap-3"><button disabled={busy} className="charis-action-primary px-5 py-3 disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Saving…" : editing ? "Save changes" : "Save sales"}</button>{editing && <button type="button" onClick={() => { setEditing(""); setSaleForm({ date: today(), cups: "", note: "", familyEntries: [blankFamilyEntry()] }); }} className="charis-action-secondary px-5 py-3">Cancel</button>}</div>
            </form>
          </section>

          <section id="sales-entries" className={`${activeSection === "sales-entries" ? "" : "hidden"} min-w-0 scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 lg:col-span-2`}>
            <h2 className="text-xl font-black">Your sales entries</h2>
            <p className="mt-1 text-sm text-slate-500">Only you and the CHARIS admin can see your records. Edit any of your past entries.</p>
            <div className="mt-5 flex flex-wrap items-end gap-3"><div><label htmlFor="history-range" className="mb-1 block text-xs font-semibold">Period</label><select id="history-range" value={historyRange} onChange={(event) => setHistoryRange(event.target.value as typeof historyRange)} className={inputClass}><option value="week">Last week</option><option value="month">Last month</option><option value="year">Last year</option></select></div><div><label htmlFor="history-payment" className="mb-1 block text-xs font-semibold">Payment</label><select id="history-payment" value={historyPayment} onChange={(event) => setHistoryPayment(event.target.value as typeof historyPayment)} className={inputClass}><option value="all">All families</option><option value="paid">Paid</option><option value="loan">Outstanding loans</option></select></div></div>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 font-semibold">Day</th><th className="px-4 py-3 font-semibold">Family</th><th className="px-4 py-3 font-semibold">Cups</th><th className="px-4 py-3 font-semibold">Amount</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{historyRows.map((row) => <tr key={row.rowId}><td className="px-4 py-3">{row.sale.date}</td><td className="px-4 py-3">{row.sale.day}</td><td className="px-4 py-3 font-semibold">{row.familyName}</td><td className="px-4 py-3">{row.cups}</td><td className="px-4 py-3">ETB {(row.cups * row.sale.pricePerCup).toLocaleString()}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.paymentStatus === "paid" ? "bg-cyan-100 text-cyan-900" : "bg-amber-100 text-amber-900"}`}>{row.paymentStatus === "paid" ? "Paid" : "Loan"}</span></td><td className="px-4 py-3"><div className="flex items-center gap-3">{row.paymentStatus === "loan" && <label className="inline-flex items-center gap-2 text-xs font-semibold text-amber-900"><input type="checkbox" disabled={busy} onChange={() => void markFamilyPaid(row.sale, row.entryIndex)} /> Mark paid</label>}<button aria-label={`Edit sales from ${row.sale.date}`} onClick={() => chooseSale(row.sale)} className="charis-action-secondary p-2"><Pencil className="h-4 w-4" /></button></div></td></tr>)}</tbody></table>{historyRows.length === 0 && <p className="p-5 text-sm text-slate-500">No family history matches this filter.</p>}</div>
          </section>
        </div>

        <div className={`${activeSection === "messages" || activeSection === "profile" ? "" : "hidden"} mt-6 grid gap-6 lg:grid-cols-2`}>
          <section id="messages" className={`${activeSection === "messages" ? "" : "hidden"} scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7`}>
            <div className="flex items-center gap-3"><MessageCircle className="h-5 w-5 text-[#17649b]" /><h2 className="text-xl font-black">Ask the admin</h2></div>
            <form onSubmit={sendIssue} className="mt-4 space-y-3">
              <label htmlFor="issue-message" className="block text-sm text-slate-600">Have an issue? Send a private message to CHARIS admin.</label>
              <textarea id="issue-message" rows={3} maxLength={2000} value={issueMessage} onChange={(event) => setIssueMessage(event.target.value)} className={inputClass} placeholder="Write a message or attach a file…" />
              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="issue-file" className="charis-action-secondary inline-flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm"><Paperclip className="h-4 w-4" /> Attach image or PDF</label>
                <input ref={issueFileInput} id="issue-file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => void chooseIssueAttachment(event)} className="sr-only" />
                <span className="text-xs text-slate-500">JPEG, PNG, WebP, or PDF · up to 3 MB</span>
              </div>
              {issueAttachment && <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50 p-3 text-sm"><span className="break-all font-medium text-slate-700">{issueAttachment.fileName}</span><button type="button" onClick={() => { setIssueAttachment(null); if (issueFileInput.current) issueFileInput.current.value = ""; }} className="text-xs font-semibold text-red-700 hover:underline">Remove file</button></div>}
              <button disabled={busy || (issueMessage.trim().length < 3 && !issueAttachment)} className="charis-action-primary px-5 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Sending…" : "Send message"}</button>
            </form>
            {issueRefreshError && <p role="status" className="mt-3 text-sm text-red-700">{issueRefreshError}</p>}
            <div className="mt-5 space-y-3">
              {issues.map((issue) => (
                <article key={issue.id} className={`rounded-2xl border p-4 ${issue.senderRole === "admin" ? "border-cyan-300/30 bg-[#19395a] text-[#F4F6FA]" : "border-blue-300/20 bg-[#16294d] text-[#F4F6FA]"}`}>
                  {issue.senderRole === "admin" && <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#7aeafa]">Message from CHARIS admin</p>}
                  {issue.senderRole === "member" && editingIssue === issue.id
                    ? <textarea aria-label="Edit your message" rows={3} minLength={3} maxLength={2000} value={editedIssueMessage} onChange={(event) => setEditedIssueMessage(event.target.value)} className={inputClass} />
                    : issue.message && <p className="whitespace-pre-wrap text-sm">{issue.message}</p>}
                  {issue.attachment && <IssueAttachmentPreview issueId={issue.id} attachment={issue.attachment} />}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#a9bdd8]">{new Date(issue.createdAt).toLocaleDateString()} · {issue.status}</p>
                    <span className="inline-flex items-center gap-1 text-xs text-[#7aeafa]" title={issue.adminSeenAt ? "Seen by admin" : "Sent; not seen by admin yet"} aria-label={issue.adminSeenAt ? "Seen by admin" : "Sent; not seen by admin yet"}>
                      {issue.adminSeenAt ? <CheckCheck className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                      {issue.adminSeenAt ? "Seen" : "Sent"}
                    </span>
                  </div>
                  {issue.senderRole === "member" && editingIssue === issue.id
                    ? <div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={() => void saveIssueEdit(issue)} className="charis-action-primary px-4 py-2 text-xs disabled:cursor-not-allowed">Save edit</button><button type="button" onClick={() => setEditingIssue("")} className="charis-action-secondary px-4 py-2 text-xs">Cancel</button></div>
                    : issue.senderRole === "member" && <div className="mt-3 flex flex-wrap gap-3"><button type="button" onClick={() => startIssueEdit(issue)} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"><Pencil className="h-3.5 w-3.5" /> Edit</button><button type="button" onClick={() => setDeletingIssue(issue)} disabled={busy} className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-red-900 disabled:opacity-50"><Trash2 className="h-3.5 w-3.5" /> Delete</button></div>}
                  {issue.reply && <p className="mt-3 rounded-xl border border-cyan-300/20 bg-[#0d2341] p-3 text-sm text-[#F4F6FA]"><strong className="text-[#7aeafa]">Admin reply:</strong> {issue.reply}</p>}
                </article>
              ))}
            </div>
          </section>

          <section id="profile" className={`${activeSection === "profile" ? "" : "hidden"} scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7`}>
            <div className="flex items-center gap-3"><UserRound className="h-5 w-5 text-[#17649b]" /><h2 className="text-xl font-black">Your profile</h2></div>
            <p className="mt-1 text-sm text-slate-500">{user.email}</p>
            <form onSubmit={saveProfile} className="mt-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-blue-100 ring-2 ring-blue-200">
                  {profilePreview ? <Image src={profilePreview} alt="Profile photo preview" fill sizes="80px" unoptimized className="object-cover" /> : <UserRound className="h-full w-full p-4 text-blue-700" />}
                </div>
                <div className="space-y-2">
                  <label htmlFor="profile-image" className="charis-action-secondary inline-flex cursor-pointer items-center gap-2 px-4 py-2.5 text-sm"><ImagePlus className="h-4 w-4" /> Choose photo</label>
                  <input id="profile-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void chooseProfileImage(event)} className="sr-only" />
                  {profilePreview && <button type="button" onClick={() => setProfileImage("")} className="ml-2 text-sm font-semibold text-rose-700 hover:text-rose-900">Remove photo</button>}
                  <p className="text-xs text-slate-500">JPEG, PNG, or WebP; saved as a compressed photo.</p>
                </div>
              </div>
              <div><label htmlFor="profile-name" className="mb-2 block text-sm font-medium">Your name</label><input id="profile-name" required minLength={2} maxLength={100} value={profileName} onChange={(event) => setProfileName(event.target.value)} className={inputClass} /></div>
              <button disabled={profileBusy} className="charis-action-primary px-5 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50">{profileBusy ? "Saving…" : "Update profile"}</button>
            </form>
          </section>
        </div>

        <section id="settings" className={`${activeSection === "settings" ? "" : "hidden"} mt-6 scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7`}>
          <div><p className="text-sm font-semibold uppercase tracking-widest text-[#17649b]">Workspace preferences</p><h2 className="mt-1 text-2xl font-black">Settings</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Manage how your CHARIS workspace looks and keep your account secure.</p></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#f2f8fc] p-4">
              <div><p className="font-bold">Appearance</p><p className="mt-1 text-sm text-slate-600">Choose the dashboard theme that feels best for your work.</p></div>
              <ThemeToggle showLabel />
            </div>
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#f2f8fc] p-4">
              <div><p className="font-semibold">Account</p><p className="mt-1 break-all text-sm text-slate-600">{user.email} · Member</p></div>
              <a href="#profile" className="charis-action-secondary shrink-0 px-4 py-2 text-sm">Edit profile</a>
            </div>
          </div>
          <div className="mt-5 rounded-2xl border border-slate-200 p-5"><div className="flex items-start justify-between gap-4"><div><p className="font-bold">Change password</p><p className="mt-1 text-sm leading-6 text-slate-500">Confirm your current password before choosing a new one.</p></div><span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-900">Secure</span></div><form onSubmit={updatePassword} className="mt-5 grid gap-4 sm:grid-cols-3"><div><label htmlFor="current-password" className="mb-2 block text-sm font-semibold">Current password</label><input id="current-password" type="password" required autoComplete="current-password" value={passwordForm.currentPassword} onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })} className={`${inputClass} w-full`} /></div><div><label htmlFor="new-password" className="mb-2 block text-sm font-semibold">New password</label><input id="new-password" type="password" required minLength={8} autoComplete="new-password" value={passwordForm.newPassword} onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })} className={`${inputClass} w-full`} /></div><div><label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold">Confirm new password</label><input id="confirm-password" type="password" required minLength={8} autoComplete="new-password" value={passwordForm.confirmPassword} onChange={(event) => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })} className={`${inputClass} w-full`} /></div><div className="sm:col-span-3"><button disabled={passwordBusy} className="charis-action-primary px-5 py-2.5 text-sm disabled:cursor-not-allowed">{passwordBusy ? "Updating…" : "Update password"}</button></div></form></div>
        </section>
        </div>
        </div>
      {deletingIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="presentation">
          <button type="button" aria-label="Close delete options" onClick={() => setDeletingIssue(null)} className="absolute inset-0 bg-slate-950/50" />
          <section role="dialog" aria-modal="true" aria-labelledby="delete-message-title" className="relative z-10 w-full max-w-md rounded-3xl border border-[#31466d] bg-[#172544] p-6 text-[#f4f6fa] shadow-2xl shadow-[#071126]/60">
            <h2 id="delete-message-title" className="text-xl font-black">Delete this message?</h2>
            <p className="mt-2 text-sm leading-6 text-[#c9d7eb]">Choose whether to remove it only from your view or permanently for both you and the admin.</p>
            <div className="mt-6 grid gap-3">
              <button type="button" disabled={busy} onClick={() => void deleteIssue(deletingIssue, "me")} className="rounded-2xl border border-cyan-300/30 bg-[#20345b] px-4 py-3 text-left font-semibold text-[#f4f6fa] transition hover:border-cyan-300 hover:bg-[#29436f] disabled:opacity-50"><span className="block">Delete for me</span><span className="mt-1 block text-xs font-normal text-[#b7c9e2]">The admin can still see this message.</span></button>
              <button type="button" disabled={busy} onClick={() => void deleteIssue(deletingIssue, "everyone")} className="rounded-2xl border border-red-400/80 bg-transparent px-4 py-3 text-left font-semibold text-[#ff9d9d] transition hover:bg-red-950/30 disabled:opacity-50"><span className="block">Delete for everyone</span><span className="mt-1 block text-xs font-normal text-[#ffb5b5]">Permanently removes this message from both sides.</span></button>
              <button type="button" onClick={() => setDeletingIssue(null)} className="rounded-full px-4 py-2 text-sm font-semibold text-[#dce7f6] transition hover:bg-white/10">Cancel</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
