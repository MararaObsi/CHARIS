import Link from "next/link";
import { ArrowRight, BarChart3, Coffee, ShieldCheck, Smartphone, Users } from "lucide-react";

import { committeeMembers } from "@/lib/mock-data";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#fffaf2] text-slate-900">
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(200,139,77,0.18),_transparent_35%),linear-gradient(135deg,_#fffaf2_0%,_#f7efe5_50%,_#f3e6d8_100%)]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <header className="flex items-center justify-between rounded-full border border-amber-200 bg-white/70 px-4 py-3 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7f4f24] text-lg font-bold text-white">C</div>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-amber-700">CHARIS</p>
                <p className="text-sm text-slate-600">Tea operations intelligence</p>
              </div>
            </div>

            <nav className="hidden items-center gap-6 text-sm text-slate-700 md:flex">
              <a href="#about">About</a>
              <a href="#mission">Mission</a>
              <a href="#team">Leadership</a>
              <Link href="/login">Login</Link>
            </nav>

            <Link
              href="/login"
              className="rounded-full bg-[#7f4f24] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#633c1b]"
            >
              Open App
            </Link>
          </header>
        </div>

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:py-24">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-amber-800">
              <Coffee className="h-3.5 w-3.5" />
              Daily revenue clarity
            </div>

            <div className="space-y-5">
              <h1 className="max-w-xl text-5xl font-black tracking-tight text-slate-900 sm:text-6xl">
                Smart tea sales management built for daily growth.
              </h1>
              <p className="max-w-lg text-lg leading-8 text-slate-700">
                CHARIS helps tea businesses log daily sales, track operational expenses, and empower auditors with real-time weekly performance dashboards.
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7f4f24] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-200 transition hover:bg-[#633c1b]"
              >
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
              >
                Staff dashboard
              </Link>
            </div>

            <div className="grid max-w-xl grid-cols-3 gap-4 pt-4">
              {[
                { label: "Daily entries", value: "5 days" },
                { label: "Expense approval", value: "Live" },
                { label: "Profit view", value: "Weekly" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-amber-100 bg-white/80 p-4 shadow-sm">
                  <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.15em] text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-amber-200 bg-white/75 p-5 shadow-[0_30px_80px_rgba(127,79,36,0.15)] backdrop-blur-sm">
            <div className="rounded-[1.5rem] bg-[#2f1d12] p-5 text-white">
              <div className="flex items-center justify-between">
                <p className="text-sm uppercase tracking-[0.2em] text-amber-200">This week</p>
                <div className="rounded-full bg-emerald-500/20 px-2 py-1 text-xs font-semibold text-emerald-300">+18.4%</div>
              </div>

              <div className="mt-8 space-y-6">
                <div>
                  <p className="text-sm text-slate-300">Gross revenue</p>
                  <p className="mt-2 text-4xl font-bold">ETB 18,090</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Cups</p>
                    <p className="mt-2 text-2xl font-bold">1,005</p>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Expenses</p>
                    <p className="mt-2 text-2xl font-bold">ETB 365</p>
                  </div>
                </div>

                <div className="rounded-2xl bg-amber-500/10 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-amber-200">Net profit</p>
                  <p className="mt-2 text-2xl font-bold text-amber-100">ETB 17,725</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              icon: BarChart3,
              title: "Revenue clarity",
              description: "Live financial summaries by day, cash flow, and net profit performance.",
            },
            {
              icon: Smartphone,
              title: "PWA-first workflow",
              description: "Install the app for quick staff entry and offline-safe daily operations.",
            },
            {
              icon: ShieldCheck,
              title: "Audit-ready control",
              description: "Review reimbursements, adjust prices, and verify all workdays on one dashboard.",
            },
          ].map(({ icon: Icon, ...feature }) => (
            <div key={feature.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 inline-flex rounded-2xl bg-[#f7efe5] p-3 text-[#7f4f24]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">{feature.title}</h3>
              <p className="mt-3 text-slate-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="mission" className="bg-slate-900 px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-amber-300">Our mission</p>
            <h2 className="mt-4 text-4xl font-black tracking-tight">Local tea culture, better operations, smarter decisions.</h2>
          </div>
          <div className="space-y-5 text-slate-300">
            <p>
              CHARIS brings warmth and structure together. We streamline the daily work behind every cup by combining staff reporting, expense control, and auditor visibility in one easy-to-use platform.
            </p>
            <p>
              Designed for five key workdays — Monday, Tuesday, Thursday, Friday, and Saturday — the platform helps the business stay organized without slowing the service experience.
            </p>
          </div>
        </div>
      </section>

      <section id="team" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-sm uppercase tracking-[0.2em] text-amber-700">Koree CHARIS</p>
          <h2 className="mt-3 text-4xl font-black text-slate-900">Leadership and committee</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {committeeMembers.map((member) => (
            <div key={member.name} className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm">
              <img src={member.image} alt={member.name} className="h-72 w-full object-cover" />
              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl font-bold text-slate-900">{member.name}</h3>
                  <span className="rounded-full bg-[#f7efe5] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-amber-800">
                    {member.department}
                  </span>
                </div>
                <p className="text-slate-600">{member.title}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-slate-600 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>© 2026 CHARIS. Built for tea operations.</p>
          <div className="flex items-center gap-5">
            <Link href="/login">Staff login</Link>
            <Link href="/admin">Auditor dashboard</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
