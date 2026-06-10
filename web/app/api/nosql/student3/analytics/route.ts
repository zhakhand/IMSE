import { NextRequest, NextResponse } from "next/server";
import { Document } from "mongodb";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

function buildPipeline(genre: string): Document[] {
  const genreMatch: Document[] = [];
  if (genre && genre !== "all") {
    genreMatch.push({ $match: { genre } });
  }

  return [
    ...genreMatch,
    { $unwind: "$songs" },
    { $match: { $expr: { $gt: [{ $size: "$songs.artists" }, 1] } } },
    {
      $facet: {
        artistStats: [
          { $unwind: "$songs.artists" },
          {
            $group: {
              _id: "$songs.artists",
              collab_songs_list: { $addToSet: "$songs.rdbms_id" },
              albums_list: { $addToSet: "$rdbms_id" },
            },
          },
        ],
        totalCollabSongs: [
          { $group: { _id: "$songs.rdbms_id" } },
          { $count: "count" },
        ],
      },
    },
    { $unwind: "$totalCollabSongs" },
    { $unwind: "$artistStats" },
    {
      $project: {
        _id: "$artistStats._id",
        collab_songs: { $size: "$artistStats.collab_songs_list" },
        albums: { $size: "$artistStats.albums_list" },
        percentage: {
          $multiply: [
            { $divide: [{ $size: "$artistStats.collab_songs_list" }, "$totalCollabSongs.count"] },
            100,
          ],
        },
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "rdbms_id",
        as: "artist",
      },
    },
    { $unwind: "$artist" },
    {
      $project: {
        _id: 0,
        username: "$artist.username",
        collab_songs: 1,
        albums: 1,
        percentage: { $round: ["$percentage", 2] },
      },
    },
    { $sort: { collab_songs: -1, username: 1 } },
  ];
}

export async function GET(request: NextRequest) {
  const genre = request.nextUrl.searchParams.get("genre") ?? "all";
  try {
    const db = await getDb();
    const rows = await db.collection("albums").aggregate(buildPipeline(genre)).toArray();
    return NextResponse.json({ ok: true, genre, rows });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Query failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
