"use client";

import Link from "next/link";
import { ArrowRight, BadgeDollarSign, CheckCheck, Coffee, TrendingUp, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";

import { expenses as baseExpenses, weeklyPerformance, settings as baseSettings } from "@/lib/mock-data";

export default function AdminPage() {
  const [expenseEntries, setExpenseEntries] = useState(baseExpenses);
  const [settings, setSettings] = useState(baseSettings);

  const metrics = useMemo(() => {
    const totalCups = weeklyPerformance.reduce((sum, item) => sum + item.cups, 0);
    const grossRevenue = weeklyPerformance.reduce((sum, item) => sum + item.revenue, 0);
    const totalExpenses = expenseEntries.reduce((sum, entry) => sum + entry.amount, 0);

    return {
      totalCups,
      grossRevenue,
      totalExpenses,
      netProfit: grossRevenue - totalExpenses,
    };
  }, [expenseEntries]);

  const handlePriceUpdate = async () => {
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentTeaPrice: settings.currentTeaPrice }),
      });

      if (!response.ok) throw new Error("Unable to update tea price");
      toast.success("Tea price updated successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update price");
    }
  };

  const handleMarkReimbursed = async (id: string) => {
    try {
      const response = await fetch(`/api/expenses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Reimbursed" }),
      });

      if (!response.ok) throw new Error("Unable to mark expense reimbursed");

      const data = await response.json();
      setExpenseEntries((current) =>
        current.map((entry) => (entry.id === id ? { ...entry, ...data.expense } : entry)),
      );
      toast.success("Expense marked as reimbursed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update expense status");
    }
  };

  return (
    <main className="min-h-screen bg-[#fffaf2] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 rounded-[2rem] border border-amber-200 bg-white/80 p-5 shadow-sm backdrop-blur-sm md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-amber-700">Auditor dashboard</p>
            <h1 className="mt-2 text-3xl font-black text-slate-900">CHARIS weekly audit</h1>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              Staff panel
            </Link>
            <Link href="/" className="rounded-full bg-[#7f4f24] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#633c1b]">
              Public site
            </Link>
          </div>
        </header>

        <div className="mb-8 grid gap-4 md:grid-cols-4">
          {[
            { icon: Coffee, label: "Total cups", value: metrics.totalCups.toString() },
            { icon: TrendingUp, label: "Gross revenue", value: `ETB ${metrics.grossRevenue.toLocaleString()}` },
            { icon: Wallet, label: "Total expenses", value: `ETB ${metrics.totalExpenses.toLocaleString()}` },
            { icon: BadgeDollarSign, label: "Net profit", value: `ETB ${metrics.netProfit.toLocaleString()}` },
          ].map(({ icon: Icon, ...card }) => (
            <div key={card.label} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7efe5] text-[#7f4f24]">
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-sm text-slate-500">{card.label}</p>
              <p className="mt-3 text-2xl font-black text-slate-900">{card.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900">5-day performance</h2>
              <span className="text-sm text-slate-500">Mon • Tue • Thu • Fri • Sat</span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyPerformance}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip formatter={(value: number) => [`ETB ${value.toLocaleString()}`, "Revenue"]} />
                  <Bar dataKey="revenue" fill="#7f4f24" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900">Dynamic pricing</h2>
              <span className="rounded-full bg-amber-500/10 px-2 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
                Live
              </span>
            </div>

            <div className="rounded-2xl bg-[#f7efe5] p-4">
              <label className="mb-2 block text-sm font-medium text-slate-700">Tea unit price</label>
              <input
                type="number"
                value={settings.currentTeaPrice}
                onChange={(event) => setSettings((current) => ({ ...current, currentTeaPrice: Number(event.target.value) }))}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3"
              />
              <button
                type="button"
                onClick={handlePriceUpdate}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#7f4f24] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#633c1b]"
              >
                Update price <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        </div>

        <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900">Expense audit</h2>
            <span className="text-sm text-slate-500">Review pending reimbursements</span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead>
                <tr className="text-sm text-slate-500">
                  <th className="pb-3 pr-4 font-medium">Staff</th>
                  <th className="pb-3 pr-4 font-medium">Date</th>
                  <th className="pb-3 pr-4 font-medium">Description</th>
                  <th className="pb-3 pr-4 font-medium">Amount</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {expenseEntries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 pr-4">{entry.userName}</td>
                    <td className="py-3 pr-4">{entry.date}</td>
                    <td className="py-3 pr-4">{entry.description}</td>
                    <td className="py-3 pr-4">ETB {entry.amount.toLocaleString()}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          entry.status === "Pending"
                            ? "bg-amber-500/10 text-amber-700"
                            : entry.status === "Approved"
                              ? "bg-emerald-500/10 text-emerald-700"
                              : "bg-sky-500/10 text-sky-700"
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="py-3">
                      {entry.status === "Reimbursed" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCheck className="h-4 w-4" />
                          Settled
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMarkReimbursed(entry.id)}
                          className="rounded-full bg-[#7f4f24] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#633c1b]"
                        >
                          Mark as reimbursed
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
