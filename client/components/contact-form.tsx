"use client";

import { Send } from "lucide-react";
import { FormEvent, useRef, useState } from "react";

import { api } from "@/lib/api";

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setSent(false);
    setError("");
    try {
      await api("/contact", {
        method: "POST",
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          message: form.get("message"),
        }),
      });
      formRef.current?.reset();
      setSent(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not send your message.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={submit} className="space-y-4 rounded-3xl border border-blue-100 bg-white p-5 shadow-xl shadow-blue-950/5 sm:p-7">
      <div>
        <label htmlFor="contact-name" className="mb-2 block text-sm font-semibold text-slate-700">Your name</label>
        <input id="contact-name" name="name" required minLength={2} maxLength={100} autoComplete="name" className={inputClass} />
      </div>
      <div>
        <label htmlFor="contact-email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
        <input id="contact-email" name="email" type="email" required maxLength={254} autoComplete="email" className={inputClass} />
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold text-slate-700">Message</label>
        <textarea id="contact-message" name="message" required minLength={3} maxLength={2000} rows={5} className={`${inputClass} resize-y`} placeholder="How can the CHARIS team help?" />
      </div>
      {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
      {sent && <p role="status" className="rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800">Your message has been sent to the CHARIS team. Thank you for reaching out.</p>}
      <button disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-[#17649b] px-6 py-3 font-semibold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:bg-[#124e7a] disabled:cursor-not-allowed disabled:opacity-60">
        <Send className="h-4 w-4" /> {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
