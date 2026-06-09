import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader } from "mysql2";
import { pool } from "@/lib/mariadb";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: { username?: string; email?: string; password?: string; region?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const username = body.username?.trim();
  const email = body.email?.trim();
  const password = body.password;
  const region = body.region?.trim();

  if (!username || !email || !password || !region) {
    return NextResponse.json(
      { ok: false, error: "username, email, password and region are required" },
      { status: 400 }
    );
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [userResult] = await conn.query<ResultSetHeader>(
      "INSERT INTO user (username, email, password) VALUES (?, ?, ?)",
      [username, email, password]
    );
    const userId = userResult.insertId;

    await conn.query(
      "INSERT INTO listener (user_id, region, premium_status) VALUES (?, ?, 0)",
      [userId, region]
    );

    await conn.query(
      "INSERT INTO playlist (user_id, name, description, is_public) VALUES (?, 'Liked Songs', 'Default Playlist', 0)",
      [userId]
    );

    await conn.commit();
    return NextResponse.json({ ok: true, userId, username, region });
  } catch (err) {
    await conn.rollback();
    const code = (err as { code?: string }).code;
    if (code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        { ok: false, error: "Username or email already taken" },
        { status: 409 }
      );
    }
    const message = err instanceof Error ? err.message : "Registration failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  } finally {
    conn.release();
  }
}
