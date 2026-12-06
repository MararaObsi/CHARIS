"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

import { api } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setErrorMessage("");
    try {
      await api("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      toast.success("Your account is ready.");
      router.push("/dashboard");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not create your account.";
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
        <h1 className="mt-8 text-3xl font-black">Create your account</h1>
        <p className="mt-2 text-slate-600">Join the CHARIS student leadership team.</p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          <div><label htmlFor="name" className="mb-2 block text-sm font-medium">Full name</label><input id="name" name="name" required minLength={2} maxLength={100} autoComplete="name" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 focus:border-blue-500 focus:outline-none" /></div>
          <div><label htmlFor="email" className="mb-2 block text-sm font-medium">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 focus:border-blue-500 focus:outline-none" /></div>
          <div><label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label><input id="password" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 focus:border-blue-500 focus:outline-none" /><p className="mt-2 text-xs text-slate-500">At least 8 characters.</p></div>
          {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{errorMessage}</p>}
          <button disabled={busy} className="w-full rounded-full bg-[#17649b] px-5 py-3 font-semibold text-white hover:bg-[#124e7a] disabled:opacity-50">{busy ? "Creating account…" : "Create account"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">Already a member? <Link href="/login" className="font-semibold text-[#17649b]">Sign in</Link></p>
      </section>
    </main>
  );
}
