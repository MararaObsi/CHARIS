import { NextRequest, NextResponse } from "next/server";

import { salesLogs, settings } from "@/lib/mock-data";

const logs = [...salesLogs];

export async function GET() {
  return NextResponse.json({ logs });
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const cupsSold = Number(payload.cupsSold ?? 0);
    const unitPriceAtTime = Number(payload.unitPriceAtTime ?? settings.currentTeaPrice);
    const totalRevenue = cupsSold * unitPriceAtTime;

    const entry = {
      id: `s${Date.now()}`,
      userId: payload.userId ?? "u1",
      userName: payload.userName ?? "Staff Member",
      date: payload.date ?? new Date().toISOString().slice(0, 10),
      dayOfWeek: payload.dayOfWeek ?? "Monday",
      cupsSold,
      unitPriceAtTime,
      totalRevenue,
      notes: payload.notes ?? "",
    };

    logs.unshift(entry);

    return NextResponse.json({ success: true, entry });
  } catch (error) {
    return NextResponse.json({ error: "Unable to save sales entry" }, { status: 500 });
  }
}
