import { NextRequest, NextResponse } from "next/server";

import { expenses } from "@/lib/mock-data";

const expenseList = [...expenses];

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payload = await request.json();

    const expenseIndex = expenseList.findIndex((item) => item.id === id);

    if (expenseIndex === -1) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    const current = expenseList[expenseIndex];
    const nextStatus = payload.status ?? current.status;
    const reimbursementDate = nextStatus === "Reimbursed" ? new Date().toISOString().slice(0, 10) : undefined;

    expenseList[expenseIndex] = {
      ...current,
      status: nextStatus,
      reimbursedAt: reimbursementDate,
    };

    return NextResponse.json({ success: true, expense: expenseList[expenseIndex] });
  } catch (error) {
    return NextResponse.json({ error: "Unable to update expense" }, { status: 500 });
  }
}
