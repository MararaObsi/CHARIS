import Link from "next/link";
import { ArrowLeft, Coffee, UserRound } from "lucide-react";

export default function RegisterPage() {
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
            <h1 className="mt-8 text-4xl font-black tracking-tight">Create your CHARIS account</h1>
            <p className="mt-4 max-w-md text-amber-100/80">
              Join the CHARIS team and begin submitting tea sales and reimbursements in minutes.
            </p>

            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-amber-500/20 p-2 text-amber-200">
                  <UserRound className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold">Roles</p>
                  <p className="text-sm text-slate-300">Staff or Auditor access available</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 lg:p-12">
            <div className="mb-6">
              <p className="text-sm uppercase tracking-[0.2em] text-amber-700">Register</p>
              <h2 className="mt-2 text-3xl font-black text-slate-900">Create account</h2>
            </div>

            <form className="space-y-5">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700">Full name</label>
                <input
                  id="name"
                  type="text"
                  defaultValue="Selam Hailu"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-amber-400 focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="role" className="mb-2 block text-sm font-medium text-slate-700">Role</label>
                <select
                  id="role"
                  defaultValue="staff"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-amber-400 focus:bg-white"
                >
                  <option value="staff">Staff</option>
                  <option value="auditor">Auditor</option>
                </select>
              </div>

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
                Create account
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Already registered?{" "}
              <Link href="/login" className="font-semibold text-[#7f4f24]">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
