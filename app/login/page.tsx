import Link from "next/link";
import { ArrowLeft, Coffee, LockKeyhole } from "lucide-react";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(200,139,77,0.18),_transparent_30%),linear-gradient(135deg,_#fffaf2_0%,_#f7efe5_100%)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="mt-10 grid overflow-hidden rounded-[2rem] border border-amber-200 bg-white/80 shadow-[0_30px_80px_rgba(127,79,36,0.15)] backdrop-blur-sm lg:grid-cols-2">
          <div className="bg-[#2f1d12] p-8 text-white lg:p-12">
            <div className="inline-flex rounded-full bg-white/10 p-3 text-amber-200">
              <Coffee className="h-6 w-6" />
            </div>
            <h1 className="mt-8 text-4xl font-black tracking-tight">Welcome back to CHARIS</h1>
            <p className="mt-4 max-w-md text-amber-100/80">
              Track your daily tea sales and keep reimbursements moving quickly across the week.
            </p>

            <div className="mt-8 space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-emerald-500/20 p-2 text-emerald-300">
                  <LockKeyhole className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold">Secure staff access</p>
                  <p className="text-sm text-slate-300">Email or Google sign-in supported</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 lg:p-12">
            <div className="mb-6">
              <p className="text-sm uppercase tracking-[0.2em] text-amber-700">Login</p>
              <h2 className="mt-2 text-3xl font-black text-slate-900">Sign in</h2>
            </div>

            <form className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">Email</label>
                <input
                  id="email"
                  type="email"
                  defaultValue="selam@charis.com"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-amber-400 focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">Password</label>
                <input
                  id="password"
                  type="password"
                  defaultValue="password123"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-amber-400 focus:bg-white"
                />
              </div>

              <button type="button" className="w-full rounded-full bg-[#7f4f24] px-4 py-3 font-semibold text-white transition hover:bg-[#633c1b]">
                Continue with email
              </button>

              <button type="button" className="w-full rounded-full border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:border-slate-300">
                Continue with Google
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              No account yet?{" "}
              <Link href="/register" className="font-semibold text-[#7f4f24]">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
