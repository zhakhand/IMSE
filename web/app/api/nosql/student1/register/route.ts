import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

async function nextId(collection: string): Promise<number> {
  const db = await getDb();
  const top = await db
    .collection(collection)
    .find({}, { projection: { rdbms_id: 1 } })
    .sort({ rdbms_id: -1 })
    .limit(1)
    .next();
  const current = (top as { rdbms_id?: number } | null)?.rdbms_id ?? 0;
  return current + 1;
}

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

  try {
    const db = await getDb();

    const existing = await db
      .collection("users")
      .findOne({ $or: [{ username }, { email }] });
    if (existing) {
      return NextResponse.json(
        { ok: false, error: "Username or email already taken" },
        { status: 409 }
      );
    }

    const userId = await nextId("users");
    await db.collection("users").insertOne({
      rdbms_id: userId,
      username,
      email,
      follower_count: 0,
      join_date: new Date(),
      following: [],
      followers: [],
      listener_info: {
        region,
        premium_status: false,
        subscription: null,
      },
    });

    const playlistId = await nextId("playlists");
    await db.collection("playlists").insertOne({
      rdbms_id: playlistId,
      user_id: userId,
      name: "Liked Songs",
      description: "Default Playlist",
      is_public: false,
      songs: [],
    });

    return NextResponse.json({ ok: true, userId, username, region });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registration failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
