import { NextRequest, NextResponse } from "next/server";
import { Document } from "mongodb";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

function buildPipeline(visibility: string): Document[] {
  const visibilityMatch: Document[] = [];
  if (visibility === "public") {
    visibilityMatch.push({ $match: { is_public: true } });
  } else if (visibility === "private") {
    visibilityMatch.push({ $match: { is_public: false } });
  }

  return [
    ...visibilityMatch,
    {
      $lookup: {
        from: "users",
        localField: "user_id",
        foreignField: "rdbms_id",
        as: "owner",
      },
    },
    { $unwind: "$owner" },
    { $match: { "owner.listener_info": { $exists: true } } },
    {
      $lookup: {
        from: "albums",
        let: { sids: "$songs" },
        pipeline: [
          { $unwind: "$songs" },
          { $match: { $expr: { $in: ["$songs.rdbms_id", "$$sids"] } } },
          { $project: { _id: 0, duration: "$songs.duration" } },
        ],
        as: "songdocs",
      },
    },
    {
      $project: {
        region: "$owner.listener_info.region",
        song_count: { $size: "$songs" },
        duration: { $sum: "$songdocs.duration" },
      },
    },
    {
      $group: {
        _id: "$region",
        playlist_count: { $sum: 1 },
        total_songs: { $sum: "$song_count" },
        total_duration: { $sum: "$duration" },
      },
    },
    {
      $project: {
        _id: 0,
        region: "$_id",
        playlist_count: 1,
        total_songs: 1,
        total_duration: 1,
        avg_songs_per_playlist: {
          $round: [
            {
              $cond: [
                { $eq: ["$playlist_count", 0] },
                0,
                { $divide: ["$total_songs", "$playlist_count"] },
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
  const visibility = request.nextUrl.searchParams.get("visibility") ?? "all";
  try {
    const db = await getDb();
    const rows = await db.collection("playlists").aggregate(buildPipeline(visibility)).toArray();
    return NextResponse.json({ ok: true, visibility, rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Query failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
