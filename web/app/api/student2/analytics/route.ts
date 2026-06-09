import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2";
import { pool } from "@/lib/mariadb";

export const dynamic = "force-dynamic";

function buildQuery(visibility: string): string {
  let filter = "";
  if (visibility === "public") {
    filter = "WHERE p.is_public = 1";
  } else if (visibility === "private") {
    filter = "WHERE p.is_public = 0";
  }

  return `
    SELECT
        l.region,
        COUNT(DISTINCT p.id) AS playlist_count,
        COUNT(ps.song_id) AS total_songs,
        ROUND(COUNT(ps.song_id) / NULLIF(COUNT(DISTINCT p.id), 0), 2) AS avg_songs_per_playlist,
        COALESCE(SUM(s.duration), 0) AS total_duration
    FROM listener l
    JOIN user u ON u.id = l.user_id
    JOIN playlist p ON p.user_id = l.user_id
    LEFT JOIN playlist_song ps ON ps.playlist_id = p.id
    LEFT JOIN song s ON s.id = ps.song_id
    ${filter}
    GROUP BY l.region
    ORDER BY playlist_count DESC
  `;
}

export async function GET(request: NextRequest) {
  const visibility = request.nextUrl.searchParams.get("visibility") ?? "all";
  try {
    const [rows] = await pool.query<RowDataPacket[]>(buildQuery(visibility));
    return NextResponse.json({ ok: true, visibility, rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Query failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
