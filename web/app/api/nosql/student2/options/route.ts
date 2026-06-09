import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();

    const listenerDocs = await db
      .collection("users")
      .find({ listener_info: { $exists: true } }, { projection: { rdbms_id: 1, username: 1 } })
      .sort({ username: 1 })
      .toArray();
    const listeners = listenerDocs.map((u) => ({ id: u.rdbms_id, username: u.username }));

    const songDocs = await db
      .collection("albums")
      .aggregate([
        { $unwind: "$songs" },
        { $project: { _id: 0, id: "$songs.rdbms_id", title: "$songs.title", album: "$title" } },
        { $sort: { title: 1 } },
      ])
      .toArray();

    return NextResponse.json({ ok: true, listeners, songs: songDocs });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load options";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
