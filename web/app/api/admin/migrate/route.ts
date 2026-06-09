import { NextResponse } from "next/server";
import { migrateToMongo } from "@/lib/migrate";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const summary = await migrateToMongo();
    return NextResponse.json({ ok: true, summary });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Migration failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
