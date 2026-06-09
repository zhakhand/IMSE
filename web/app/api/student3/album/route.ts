import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader } from "mysql2";
import { pool } from "@/lib/mariadb";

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

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [albumResult] = await conn.query<ResultSetHeader>(
      "INSERT INTO album (title, genre) VALUES (?, ?)",
      [title, genre]
    );
    const albumId = albumResult.insertId;

    await conn.query("INSERT INTO album_artist (album_id, artist_id) VALUES ?", [
      artistIds.map((artistId) => [albumId, artistId]),
    ]);

    for (const song of songs) {
      const [songResult] = await conn.query<ResultSetHeader>(
        "INSERT INTO song (album_id, title, duration, bpm) VALUES (?, ?, ?, ?)",
        [albumId, song.title!.trim(), Number(song.duration) || 0, Number(song.bpm) || 0]
      );
      const songId = songResult.insertId;
      await conn.query("INSERT INTO song_artist (song_id, artist_id) VALUES ?", [
        artistIds.map((artistId) => [songId, artistId]),
      ]);
    }

    await conn.commit();
    return NextResponse.json({ ok: true, albumId, songCount: songs.length, artistCount: artistIds.length });
  } catch (err) {
    await conn.rollback();
    const message = err instanceof Error ? err.message : "Failed to add album";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  } finally {
    conn.release();
  }
}
