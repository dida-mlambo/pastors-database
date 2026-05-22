import { NextRequest, NextResponse } from "next/server";
import { dispatchReminders } from "@/lib/reminders/dispatch";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await dispatchReminders();
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    console.error("[cron] reminder dispatch failed", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Dispatch failed" },
      { status: 500 }
    );
  }
}
