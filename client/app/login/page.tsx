"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { User } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setErrorMessage("");
    try {
      const { user } = await api<{ user: User }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      router.push(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not sign in.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="charis-page-enter flex min-h-screen items-center justify-center bg-[#f2f8fc] px-4 py-10">
      <section className="charis-card-enter w-full max-w-md rounded-[2rem] border border-blue-100 bg-white p-8 shadow-xl sm:p-10">
        <Link href="/" className="inline-flex items-center gap-3 text-sm font-semibold text-[#17649b]"><span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white"><Image src="https://res.cloudinary.com/bzhwdxbr/image/upload/v1796548137/charis/migrated/100cmx100cm-blue.png" alt="FOCUS JIT logo" fill sizes="48px" className="object-contain p-0.5" /></span><span>CHARIS · FOCUS JIT</span></Link>
        <h1 className="mt-8 text-3xl font-black">Welcome back</h1>
        <p className="mt-2 text-slate-600">Sign in to your CHARIS account.</p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          <div><label htmlFor="email" className="mb-2 block text-sm font-medium">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 focus:border-blue-500 focus:outline-none" /></div>
          <div><label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 focus:border-blue-500 focus:outline-none" /></div>
          {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{errorMessage}</p>}
          <button disabled={busy} className="w-full rounded-full bg-[#17649b] px-5 py-3 font-semibold text-white hover:bg-[#124e7a] disabled:opacity-50">{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">Not registered yet? <Link href="/register" className="font-semibold text-[#17649b]">Create an account</Link></p>
      </section>
    </main>
  );
}
