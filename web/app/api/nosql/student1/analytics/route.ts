import { NextRequest, NextResponse } from "next/server";
import { Document } from "mongodb";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

function buildPipeline(membership: string): Document[] {
  const match: Document = { listener_info: { $exists: true } };
  if (membership === "premium") {
    match["listener_info.premium_status"] = true;
  } else if (membership === "free") {
    match["listener_info.premium_status"] = false;
  }

  return [
    { $match: match },
    {
      $lookup: {
        from: "playlists",
        localField: "rdbms_id",
        foreignField: "user_id",
        as: "pl",
      },
    },
    {
      $group: {
        _id: "$listener_info.region",
        listener_count: { $sum: 1 },
        playlist_count: { $sum: { $size: "$pl" } },
        premium_listeners: {
          $sum: { $cond: ["$listener_info.premium_status", 1, 0] },
        },
        most_recent_signup: { $max: "$join_date" },
      },
    },
    {
      $project: {
        _id: 0,
        region: "$_id",
        listener_count: 1,
        playlist_count: 1,
        premium_listeners: 1,
        most_recent_signup: 1,
        avg_playlists_per_listener: {
          $round: [
            {
              $cond: [
                { $eq: ["$listener_count", 0] },
                0,
                { $divide: ["$playlist_count", "$listener_count"] },
              ],
            },
            2,
          ],
        },
      },
    },
    { $sort: { playlist_count: -1 } },
  ];
}

export async function GET(request: NextRequest) {
  const membership = request.nextUrl.searchParams.get("membership") ?? "all";
  const explain = request.nextUrl.searchParams.get("explain") === "true";

  try {
    const db = await getDb();
    const pipeline = buildPipeline(membership);

    if (explain) {
      const stats = await db
        .collection("users")
        .aggregate(pipeline)
        .explain("executionStats");
      return NextResponse.json({ ok: true, membership, explain: stats });
    }

    const rows = await db.collection("users").aggregate(pipeline).toArray();
    return NextResponse.json({ ok: true, membership, rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Query failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
