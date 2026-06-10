import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2";
import { pool } from "@/lib/mariadb";

export const dynamic = "force-dynamic";

function buildQuery(genre: string): { sql: string; params: unknown[] } {
  const params: unknown[] = [];
  let genreFilter = "";
  if (genre && genre !== "all") {
    genreFilter = "AND a.genre = ?";
    params.push(genre);
  }

  const sql = `
    SELECT
        u.username,
        COUNT(DISTINCT s.id) AS collab_songs,
        COUNT(DISTINCT a.id) AS albums,
        (COUNT(DISTINCT s.id) / (
            SELECT COUNT(DISTINCT s2.id)
            FROM song s2
            JOIN album a2 ON a2.id = s2.album_id
            WHERE s2.id IN (SELECT song_id FROM song_artist GROUP BY song_id HAVING COUNT(*) > 1)
            ${genre === 'all' ? '' : 'AND a2.genre = ?'}
        ) * 100) AS percentage
    FROM artist ar
    JOIN user u ON u.id = ar.user_id
    JOIN song_artist sa ON sa.artist_id = ar.user_id
    JOIN song s ON s.id = sa.song_id
    JOIN album a ON a.id = s.album_id
    WHERE s.id IN (SELECT song_id FROM song_artist GROUP BY song_id HAVING COUNT(*) > 1)
    ${genreFilter}
    GROUP BY u.id, u.username
    HAVING collab_songs > 0
    ORDER BY collab_songs DESC, u.username ASC
  `;
  
  const finalParams = genre === 'all' ? params : [params[0], ...params];
  return { sql, params: finalParams };
}

export async function GET(request: NextRequest) {
  const genre = request.nextUrl.searchParams.get("genre") ?? "all";
  try {
    const { sql, params } = buildQuery(genre);
    const [rows] = await pool.query<RowDataPacket[]>(sql, params);
    return NextResponse.json({ ok: true, genre, rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Query failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
