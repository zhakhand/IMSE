import { NextResponse } from "next/server";
import { RowDataPacket } from "mysql2";
import { pool } from "@/lib/mariadb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [listeners] = await pool.query<RowDataPacket[]>(
      "SELECT u.id, u.username FROM listener l JOIN user u ON u.id = l.user_id ORDER BY u.username"
    );
    const [songs] = await pool.query<RowDataPacket[]>(
      "SELECT s.id, s.title, a.title AS album FROM song s JOIN album a ON s.album_id = a.id ORDER BY s.title"
    );
    return NextResponse.json({ ok: true, listeners, songs });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load options";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
