"use client";

import Link from "next/link";
import { CalendarDays, Coffee, CreditCard, TrendingUp, Wallet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { expenses, salesLogs, settings } from "@/lib/mock-data";

const weekdays = ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"];

export default function DashboardPage() {
  const [salesForm, setSalesForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    cupsSold: "180",
    dayOfWeek: "Monday",
    notes: "",
  });

  const [expenseForm, setExpenseForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    amount: "75",
    description: "Milk and sugar",
  });

  const [sales, setSales] = useState(salesLogs);
  const [expenseEntries, setExpenseEntries] = useState(expenses);

  const totalCups = sales.reduce((sum, entry) => sum + entry.cupsSold, 0);
  const totalRevenue = sales.reduce((sum, entry) => sum + entry.totalRevenue, 0);
  const totalExpenses = expenseEntries.reduce((sum, entry) => sum + entry.amount, 0);

  const handleSalesSubmit = async () => {
    try {
      const payload = {
        userId: "u1",
        userName: "Selam Hailu",
        date: salesForm.date,
        dayOfWeek: salesForm.dayOfWeek,
        cupsSold: Number(salesForm.cupsSold),
        notes: salesForm.notes,
        unitPriceAtTime: settings.currentTeaPrice,
      };

      const response = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Unable to save sales");

      const data = await response.json();
      setSales((current) => [data.entry, ...current]);
      toast.success("Daily tea sales submitted successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to submit sales entry");
    }
  };

  const handleExpenseSubmit = async () => {
    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "u1",
          userName: "Selam Hailu",
          date: expenseForm.date,
          amount: Number(expenseForm.amount),
          description: expenseForm.description,
        }),
      });

      if (!response.ok) throw new Error("Unable to save expense");

      const data = await response.json();
      setExpenseEntries((current) => [data.expense, ...current]);
      toast.success("Expense saved and sent for approval");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to submit expense");
    }
  };

  return (
    <main className="min-h-screen bg-[#fffaf2] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 rounded-[2rem] border border-amber-200 bg-white/80 p-5 shadow-sm backdrop-blur-sm md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-amber-700">Staff dashboard</p>
            <h1 className="mt-2 text-3xl font-black text-slate-900">CHARIS operations</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-full bg-[#f7efe5] px-3 py-2 text-sm font-medium text-[#7f4f24]">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
            </div>
            <Link href="/admin" className="rounded-full bg-[#7f4f24] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#633c1b]">
              Auditor view
            </Link>
          </div>
        </header>

        <div className="mb-8 grid gap-4 md:grid-cols-4">
          {[
            { icon: Coffee, label: "Tea cups sold", value: `${totalCups}` },
            { icon: TrendingUp, label: "Revenue", value: `ETB ${totalRevenue.toLocaleString()}` },
            { icon: Wallet, label: "Expenses", value: `ETB ${totalExpenses.toLocaleString()}` },
            { icon: CalendarDays, label: "Active days", value: weekdays.length.toString() },
          ].map(({ icon: Icon, ...stat }) => (
            <div key={stat.label} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7efe5] text-[#7f4f24]">
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="mt-3 text-2xl font-black text-slate-900">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900">Submit daily tea sales</h2>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
                {settings.currentTeaPrice} ETB / cup
              </span>
            </div>

            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Date</label>
                  <input
                    type="date"
                    value={salesForm.date}
                    onChange={(event) => setSalesForm((current) => ({ ...current, date: event.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Day</label>
                  <select
                    value={salesForm.dayOfWeek}
                    onChange={(event) => setSalesForm((current) => ({ ...current, dayOfWeek: event.target.value }))}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  >
                    {weekdays.map((day) => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Tea cups sold</label>
                <input
                  type="number"
                  min={0}
                  value={salesForm.cupsSold}
                  onChange={(event) => setSalesForm((current) => ({ ...current, cupsSold: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Notes</label>
                <textarea
                  rows={3}
                  value={salesForm.notes}
                  onChange={(event) => setSalesForm((current) => ({ ...current, notes: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  placeholder="Optional notes about traffic, promotions, or service changes"
                />
              </div>

              <button
                type="button"
                onClick={handleSalesSubmit}
                className="w-full rounded-full bg-[#7f4f24] px-4 py-3 font-semibold text-white transition hover:bg-[#633c1b]"
              >
                Submit daily entry
              </button>
            </div>
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900">Add expense</h2>
              <div className="rounded-full bg-[#f7efe5] p-2 text-[#7f4f24]">
                <CreditCard className="h-4 w-4" />
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Date</label>
                <input
                  type="date"
                  value={expenseForm.date}
                  onChange={(event) => setExpenseForm((current) => ({ ...current, date: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Amount (ETB)</label>
                <input
                  type="number"
                  min={0}
                  value={expenseForm.amount}
                  onChange={(event) => setExpenseForm((current) => ({ ...current, amount: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Description</label>
                <input
                  type="text"
                  value={expenseForm.description}
                  onChange={(event) => setExpenseForm((current) => ({ ...current, description: event.target.value }))}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  placeholder="Milk, sugar, cleaning supplies..."
                />
              </div>

              <button
                type="button"
                onClick={handleExpenseSubmit}
                className="w-full rounded-full border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Add expense request
              </button>
            </div>
          </section>
        </div>

        <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900">Recent submissions</h2>
            <span className="text-sm text-slate-500">Updated in real time</span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead>
                <tr className="text-sm text-slate-500">
                  <th className="pb-3 pr-4 font-medium">Date</th>
                  <th className="pb-3 pr-4 font-medium">Day</th>
                  <th className="pb-3 pr-4 font-medium">Cups</th>
                  <th className="pb-3 pr-4 font-medium">Revenue</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {sales.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 pr-4">{entry.date}</td>
                    <td className="py-3 pr-4">{entry.dayOfWeek}</td>
                    <td className="py-3 pr-4">{entry.cupsSold}</td>
                    <td className="py-3 pr-4">ETB {entry.totalRevenue.toLocaleString()}</td>
                    <td className="py-3">
                      <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-700">
                        Submitted
                      </span>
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
