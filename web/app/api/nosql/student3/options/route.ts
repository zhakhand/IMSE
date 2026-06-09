import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();

    const artistDocs = await db
      .collection("users")
      .find({ artist_info: { $exists: true } }, { projection: { rdbms_id: 1, username: 1 } })
      .sort({ username: 1 })
      .toArray();
    const artists = artistDocs.map((u) => ({ id: u.rdbms_id, username: u.username }));

    const genres = (await db.collection("albums").distinct("genre")).sort();

    return NextResponse.json({ ok: true, artists, genres });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load options";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
