import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader } from "mysql2";
import { pool } from "@/lib/mariadb";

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
  const isPublic = body.isPublic ? 1 : 0;
  const songIds = Array.isArray(body.songIds) ? body.songIds : [];

  if (!userId || !name) {
    return NextResponse.json(
      { ok: false, error: "A listener and a playlist name are required" },
      { status: 400 }
    );
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query<ResultSetHeader>(
      "INSERT INTO playlist (user_id, name, description, is_public) VALUES (?, ?, ?, ?)",
      [userId, name, description, isPublic]
    );
    const playlistId = result.insertId;

    if (songIds.length > 0) {
      const rows = songIds.map((songId) => [playlistId, songId]);
      await conn.query("INSERT INTO playlist_song (playlist_id, song_id) VALUES ?", [rows]);
    }

    await conn.commit();
    return NextResponse.json({ ok: true, playlistId, songCount: songIds.length });
  } catch (err) {
    await conn.rollback();
    const message = err instanceof Error ? err.message : "Failed to create playlist";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  } finally {
    conn.release();
  }
}
