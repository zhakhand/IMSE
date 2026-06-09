import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2";
import { pool } from "@/lib/mariadb";

export const dynamic = "force-dynamic";

function buildQuery(membership: string): { sql: string; params: unknown[] } {
  let premiumFilter = "";
  const params: unknown[] = [];
  if (membership === "premium") {
    premiumFilter = "WHERE l.premium_status = 1";
  } else if (membership === "free") {
    premiumFilter = "WHERE l.premium_status = 0";
  }

  const sql = `
    SELECT
        l.region,
        COUNT(DISTINCT l.user_id) AS listener_count,
        COUNT(DISTINCT p.id) AS playlist_count,
        ROUND(COUNT(DISTINCT p.id) / COUNT(DISTINCT l.user_id), 2) AS avg_playlists_per_listener,
        COUNT(DISTINCT CASE WHEN l.premium_status = 1 THEN l.user_id END) AS premium_listeners,
        MAX(u.join_date) AS most_recent_signup
    FROM listener l
    JOIN user u ON u.id = l.user_id
    LEFT JOIN playlist p ON p.user_id = l.user_id
    ${premiumFilter}
    GROUP BY l.region
    ORDER BY playlist_count DESC
  `;
  return { sql, params };
}

export async function GET(request: NextRequest) {
  const membership = request.nextUrl.searchParams.get("membership") ?? "all";

  try {
    const { sql, params } = buildQuery(membership);
    const [rows] = await pool.query<RowDataPacket[]>(sql, params);
    return NextResponse.json({ ok: true, membership, rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Query failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
