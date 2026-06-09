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
      $project: {
        albumId: "$rdbms_id",
        songId: "$songs.rdbms_id",
        artists: "$songs.artists",
      },
    },
    { $unwind: "$artists" },
    {
      $group: {
        _id: "$artists",
        collab_songs: { $addToSet: "$songId" },
        albums: { $addToSet: "$albumId" },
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
        collab_songs: { $size: "$collab_songs" },
        albums: { $size: "$albums" },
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
