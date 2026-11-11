import { NextRequest, NextResponse } from "next/server";

import { settings } from "@/lib/mock-data";

const currentSettings = { ...settings };

export async function GET() {
  return NextResponse.json({ settings: currentSettings });
}

export async function PUT(request: NextRequest) {
  try {
    const payload = await request.json();

    Object.assign(currentSettings, payload);

    return NextResponse.json({ success: true, settings: currentSettings });
  } catch (error) {
    return NextResponse.json({ error: "Unable to update settings" }, { status: 500 });
  }
}
