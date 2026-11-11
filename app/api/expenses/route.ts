import { NextRequest, NextResponse } from "next/server";

import { expenses } from "@/lib/mock-data";

const expenseList = [...expenses];

export async function GET() {
  return NextResponse.json({ expenses: expenseList });
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const entry = {
      id: `e${Date.now()}`,
      userId: payload.userId ?? "u1",
      userName: payload.userName ?? "Staff Member",
      date: payload.date ?? new Date().toISOString().slice(0, 10),
      amount: Number(payload.amount ?? 0),
      description: payload.description ?? "Operational expense",
      receiptUrl: payload.receiptUrl ?? "",
      status: "Pending",
    };

    expenseList.unshift(entry);

    return NextResponse.json({ success: true, expense: entry });
  } catch (error) {
    return NextResponse.json({ error: "Unable to create expense" }, { status: 500 });
  }
}
