import { RowDataPacket } from "mysql2";
import { pool } from "@/lib/mariadb";
import { getDb } from "@/lib/mongodb";
import { setMode } from "@/lib/appState";

function bitToBool(value: unknown): boolean {
  if (Buffer.isBuffer(value)) return value[0] === 1;
  return Boolean(value);
}

async function fetchAll(table: string): Promise<RowDataPacket[]> {
  const [rows] = await pool.query<RowDataPacket[]>(`SELECT * FROM \`${table}\``);
  return rows;
}

export type MigrationSummary = {
  users: number;
  albums: number;
  playlists: number;
};

export async function migrateToMongo(): Promise<MigrationSummary> {
  const [
    users,
    listeners,
    artists,
    subscriptions,
    follows,
    albums,
    songs,
    albumArtists,
    songArtists,
    playlists,
    playlistSongs,
  ] = await Promise.all([
    fetchAll("user"),
    fetchAll("listener"),
    fetchAll("artist"),
    fetchAll("subscription"),
    fetchAll("follow"),
    fetchAll("album"),
    fetchAll("song"),
    fetchAll("album_artist"),
    fetchAll("song_artist"),
    fetchAll("playlist"),
    fetchAll("playlist_song"),
  ]);

  const listenerByUser = new Map<number, RowDataPacket>();
  for (const l of listeners) listenerByUser.set(l.user_id, l);

  const artistByUser = new Map<number, RowDataPacket>();
  for (const a of artists) artistByUser.set(a.user_id, a);

  const subscriptionsByListener = new Map<number, RowDataPacket[]>();
  for (const s of subscriptions) {
    if (!subscriptionsByListener.has(s.listener_id)) subscriptionsByListener.set(s.listener_id, []);
    subscriptionsByListener.get(s.listener_id)!.push(s);
  }

  const followingByUser = new Map<number, number[]>();
  const followersByUser = new Map<number, number[]>();
  for (const f of follows) {
    if (!followingByUser.has(f.follower_id)) followingByUser.set(f.follower_id, []);
    followingByUser.get(f.follower_id)!.push(f.followed_id);
    if (!followersByUser.has(f.followed_id)) followersByUser.set(f.followed_id, []);
    followersByUser.get(f.followed_id)!.push(f.follower_id);
  }

  const userDocs = users.map((u) => {
    const doc: Record<string, unknown> = {
      rdbms_id: u.id,
      username: u.username,
      email: u.email,
      follower_count: u.follower_count,
      join_date: u.join_date,
      following: followingByUser.get(u.id) ?? [],
      followers: followersByUser.get(u.id) ?? [],
    };

    const listener = listenerByUser.get(u.id);
    if (listener) {
      const subs = subscriptionsByListener.get(u.id) ?? [];
      // Sort subscriptions by billing_date descending to identify the latest one
      const sortedSubs = [...subs].sort((a, b) => {
        const dateA = new Date(a.billing_date).getTime();
        const dateB = new Date(b.billing_date).getTime();
        return dateB - dateA;
      });

      doc.listener_info = {
        region: listener.region,
        premium_status: bitToBool(listener.premium_status),
        subscriptions: sortedSubs.map((sub, index) => ({
          subscription_no: sub.subscription_no,
          type: sub.type,
          billing_fee: Number(sub.billing_fee),
          billing_date: sub.billing_date,
          payment_status: bitToBool(sub.payment_status),
          is_active: index === 0, // The first one in the sorted list is the most recent
        })),
      };
    }

    const artist = artistByUser.get(u.id);
    if (artist) {
      doc.artist_info = {
        artist_bio: artist.artist_bio,
        verified_status: bitToBool(artist.verified_status),
      };
    }

    return doc;
  });

  const albumArtistsByAlbum = new Map<number, number[]>();
  for (const aa of albumArtists) {
    if (!albumArtistsByAlbum.has(aa.album_id)) albumArtistsByAlbum.set(aa.album_id, []);
    albumArtistsByAlbum.get(aa.album_id)!.push(aa.artist_id);
  }

  const songArtistsBySong = new Map<number, number[]>();
  for (const sa of songArtists) {
    if (!songArtistsBySong.has(sa.song_id)) songArtistsBySong.set(sa.song_id, []);
    songArtistsBySong.get(sa.song_id)!.push(sa.artist_id);
  }

  const songsByAlbum = new Map<number, RowDataPacket[]>();
  for (const s of songs) {
    if (!songsByAlbum.has(s.album_id)) songsByAlbum.set(s.album_id, []);
    songsByAlbum.get(s.album_id)!.push(s);
  }

  const albumDocs = albums.map((a) => ({
    rdbms_id: a.id,
    title: a.title,
    release_date: a.release_date,
    genre: a.genre,
    artists: albumArtistsByAlbum.get(a.id) ?? [],
    songs: (songsByAlbum.get(a.id) ?? []).map((s) => ({
      rdbms_id: s.id,
      title: s.title,
      duration: s.duration,
      bpm: s.bpm,
      artists: songArtistsBySong.get(s.id) ?? [],
    })),
  }));

  const songsByPlaylist = new Map<number, number[]>();
  for (const ps of playlistSongs) {
    if (!songsByPlaylist.has(ps.playlist_id)) songsByPlaylist.set(ps.playlist_id, []);
    songsByPlaylist.get(ps.playlist_id)!.push(ps.song_id);
  }

  const playlistDocs = playlists.map((p) => ({
    rdbms_id: p.id,
    user_id: p.user_id,
    name: p.name,
    description: p.description,
    is_public: bitToBool(p.is_public),
    songs: songsByPlaylist.get(p.id) ?? [],
  }));

  const db = await getDb();
  await Promise.all([
    db.collection("users").drop().catch(() => undefined),
    db.collection("albums").drop().catch(() => undefined),
    db.collection("playlists").drop().catch(() => undefined),
  ]);

  if (userDocs.length > 0) await db.collection("users").insertMany(userDocs);
  if (albumDocs.length > 0) await db.collection("albums").insertMany(albumDocs);
  if (playlistDocs.length > 0) await db.collection("playlists").insertMany(playlistDocs);

  await db
    .collection("users")
    .createIndex({ "listener_info.premium_status": 1, "listener_info.region": 1 });

  // Student 2
  await db.collection("users").createIndex({ rdbms_id: 1 });
  await db.collection("albums").createIndex({ "songs.rdbms_id": 1 });

  await setMode("nosql");

  return {
    users: userDocs.length,
    albums: albumDocs.length,
    playlists: playlistDocs.length,
  };
}
