import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: {
    userId?: number;
    name?: string;
    description?: string;
    isPublic?: boolean;
    songIds?: number[];
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const userId = body.userId;
  const name = body.name?.trim();
  const description = body.description?.trim() ?? "";
  const isPublic = Boolean(body.isPublic);
  const songIds = Array.isArray(body.songIds) ? body.songIds : [];

  if (!userId || !name) {
    return NextResponse.json(
      { ok: false, error: "A listener and a playlist name are required" },
      { status: 400 }
    );
  }

  try {
    const db = await getDb();
    const top = await db
      .collection("playlists")
      .find({}, { projection: { rdbms_id: 1 } })
      .sort({ rdbms_id: -1 })
      .limit(1)
      .next();
    const playlistId = ((top as { rdbms_id?: number } | null)?.rdbms_id ?? 0) + 1;

    await db.collection("playlists").insertOne({
      rdbms_id: playlistId,
      user_id: userId,
      name,
      description,
      is_public: isPublic,
      songs: songIds,
    });

    return NextResponse.json({ ok: true, playlistId, songCount: songIds.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create playlist";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
