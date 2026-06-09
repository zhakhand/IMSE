import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

type SongInput = { title?: string; duration?: number; bpm?: number };

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: { title?: string; genre?: string; artistIds?: number[]; songs?: SongInput[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const title = body.title?.trim();
  const genre = body.genre?.trim();
  const artistIds = Array.isArray(body.artistIds) ? body.artistIds : [];
  const songs = (Array.isArray(body.songs) ? body.songs : []).filter((s) => s.title?.trim());

  if (!title || !genre || artistIds.length < 1 || songs.length < 1) {
    return NextResponse.json(
      { ok: false, error: "Title, genre, at least one artist and at least one song are required" },
      { status: 400 }
    );
  }

  try {
    const db = await getDb();

    const topAlbum = await db
      .collection("albums")
      .find({}, { projection: { rdbms_id: 1 } })
      .sort({ rdbms_id: -1 })
      .limit(1)
      .next();
    const albumId = ((topAlbum as { rdbms_id?: number } | null)?.rdbms_id ?? 0) + 1;

    const topSong = await db
      .collection("albums")
      .aggregate([
        { $unwind: "$songs" },
        { $group: { _id: null, maxId: { $max: "$songs.rdbms_id" } } },
      ])
      .next();
    let nextSongId = ((topSong as { maxId?: number } | null)?.maxId ?? 0) + 1;

    const songDocs = songs.map((s) => ({
      rdbms_id: nextSongId++,
      title: s.title!.trim(),
      duration: Number(s.duration) || 0,
      bpm: Number(s.bpm) || 0,
      artists: artistIds,
    }));

    await db.collection("albums").insertOne({
      rdbms_id: albumId,
      title,
      release_date: new Date(),
      genre,
      artists: artistIds,
      songs: songDocs,
    });

    return NextResponse.json({ ok: true, albumId, songCount: songDocs.length, artistCount: artistIds.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to add album";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
