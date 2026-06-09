import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2";
import { pool } from "@/lib/mariadb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [artists] = await pool.query<RowDataPacket[]>(
      "SELECT u.id, u.username FROM artist ar JOIN user u ON u.id = ar.user_id ORDER BY u.username"
    );
    const [genreRows] = await pool.query<RowDataPacket[]>(
      "SELECT DISTINCT genre FROM album ORDER BY genre"
    );
    const genres = genreRows.map((r) => r.genre);
    return NextResponse.json({ ok: true, artists, genres });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load options";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
