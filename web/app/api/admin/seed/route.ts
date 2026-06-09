import { NextResponse } from "next/server";
import { seedDatabase } from "@/lib/seed";
import { setMode } from "@/lib/appState";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const summary = await seedDatabase();
    await setMode("sql");
    return NextResponse.json({ ok: true, summary });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
