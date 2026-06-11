import { PoolConnection } from "mysql2/promise";
import { pool } from "@/lib/mariadb";
import { REGIONS } from "@/lib/constants";

const GENRES = ["Pop", "Rock", "Hip-Hop", "Jazz", "Electronic", "Classical", "Indie", "Synthwave"];
const SUBSCRIPTION_TYPES = ["Free", "Individual", "Family", "Student", "Duo"];
const PLAYLIST_NAMES = ["Workout", "Chill", "Party", "Focus", "Throwback", "Road Trip", "Sleep", "Morning Coffee"];
const ADJECTIVES = ["Midnight", "Golden", "Electric", "Silent", "Neon", "Crimson", "Velvet", "Lunar", "Solar", "Frozen"];
const NOUNS = ["City", "Dreams", "Echoes", "Horizon", "Pulse", "Waves", "Shadows", "Mirage", "Voyage", "Bloom"];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

function pickMany<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  const result: T[] = [];
  for (let i = 0; i < count && copy.length > 0; i++) {
    result.push(copy.splice(randInt(0, copy.length - 1), 1)[0]);
  }
  return result;
}

function randomDate(startYear: number, endYear: number): string {
  const year = randInt(startYear, endYear);
  const month = String(randInt(1, 12)).padStart(2, "0");
  const day = String(randInt(1, 28)).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function randomPastTimestamp(maxDaysAgo: number, minDaysAgo: number): string {
  const days = randInt(minDaysAgo, maxDaysAgo);
  const date = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 19).replace("T", " ");
}

async function truncateAll(conn: PoolConnection): Promise<void> {
  const tables = [
    "playlist_song",
    "playlist",
    "song_artist",
    "album_artist",
    "song",
    "album",
    "follow",
    "subscription",
    "listener",
    "artist",
    "user",
  ];
  await conn.query("SET FOREIGN_KEY_CHECKS = 0");
  for (const table of tables) {
    await conn.query(`TRUNCATE TABLE \`${table}\``);
  }
  await conn.query("SET FOREIGN_KEY_CHECKS = 1");
}

export type SeedSummary = {
  users: number;
  listeners: number;
  artists: number;
  albums: number;
  songs: number;
  playlists: number;
  follows: number;
};

export async function seedDatabase(): Promise<SeedSummary> {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await truncateAll(conn);

    const listenerCount = 22;
    const artistCount = 10;
    const totalUsers = listenerCount + artistCount;

    const userRows: [string, string, string, number, string][] = [];
    for (let i = 1; i <= totalUsers; i++) {
      const name = `user${i}`;
      userRows.push([
        name,
        `${name}@spotify.test`,
        `pass_${name}`,
        randInt(0, 5000),
        randomPastTimestamp(720, 7),
      ]);
    }
    await conn.query(
      "INSERT INTO user (username, email, password, follower_count, join_date) VALUES ?",
      [userRows]
    );

    const listenerIds = Array.from({ length: listenerCount }, (_, i) => i + 1);
    const artistIds = Array.from({ length: artistCount }, (_, i) => listenerCount + i + 1);

    const listenerRows = listenerIds.map((id) => [id, pick(REGIONS), randInt(0, 1)]);
    await conn.query("INSERT INTO listener (user_id, region, premium_status) VALUES ?", [listenerRows]);

    const artistRows = artistIds.map((id) => [id, `Artist biography for user ${id}.`, randInt(0, 1)]);
    await conn.query("INSERT INTO artist (user_id, artist_bio, verified_status) VALUES ?", [artistRows]);

    const subscriptionRows: [number, string, number, string, number, number][] = [];
    for (const id of listenerIds) {
      const count = randInt(1, 4);
      // Generate dates in descending order to easily pick the "current" one
      const dates: string[] = [];
      for (let s = 0; s < count; s++) {
        dates.push(randomDate(2023, 2026));
      }
      dates.sort((a, b) => b.localeCompare(a)); // Sort descending (latest first)

      for (let s = 1; s <= count; s++) {
        subscriptionRows.push([
          s, // subscription_no
          pick(SUBSCRIPTION_TYPES),
          Number((Math.random() * 15 + 4.99).toFixed(2)),
          dates[s - 1], // Assign the sorted dates
          id,
          randInt(0, 1),
        ]);
      }
    }
    await conn.query(
      "INSERT INTO subscription (subscription_no, type, billing_fee, billing_date, listener_id, payment_status) VALUES ?",
      [subscriptionRows]
    );

    const albumCount = 12;
    const albumRows = Array.from({ length: albumCount }, () => [
      `${pick(ADJECTIVES)} ${pick(NOUNS)}`,
      randomDate(2018, 2026),
      pick(GENRES),
    ]);
    await conn.query("INSERT INTO album (title, release_date, genre) VALUES ?", [albumRows]);
    const albumIds = Array.from({ length: albumCount }, (_, i) => i + 1);

    const albumArtistRows: [number, number][] = [];
    for (const albumId of albumIds) {
      const performers = pickMany(artistIds, randInt(1, 3));
      for (const artistId of performers) {
        albumArtistRows.push([albumId, artistId]);
      }
    }
    await conn.query("INSERT INTO album_artist (album_id, artist_id) VALUES ?", [albumArtistRows]);

    const songRows: [number, string, number, number][] = [];
    const songAlbumMap: number[] = [];
    for (const albumId of albumIds) {
      const count = randInt(3, 6);
      for (let s = 0; s < count; s++) {
        songRows.push([albumId, `${pick(ADJECTIVES)} ${pick(NOUNS)}`, randInt(120, 360), randInt(70, 180)]);
        songAlbumMap.push(albumId);
      }
    }
    await conn.query("INSERT INTO song (album_id, title, duration, bpm) VALUES ?", [songRows]);
    const songIds = Array.from({ length: songRows.length }, (_, i) => i + 1);

    const songArtistRows: [number, number][] = [];
    for (let i = 0; i < songIds.length; i++) {
      const albumId = songAlbumMap[i];
      const albumPerformers = albumArtistRows.filter((r) => r[0] === albumId).map((r) => r[1]);
      const performers = pickMany(albumPerformers.length > 0 ? albumPerformers : artistIds, randInt(1, 2));
      for (const artistId of performers) {
        songArtistRows.push([songIds[i], artistId]);
      }
    }
    await conn.query("INSERT INTO song_artist (song_id, artist_id) VALUES ?", [songArtistRows]);

    const playlistRows: [number, string, string, number][] = [];
    const playlistOwners: number[] = [];
    for (const listenerId of listenerIds) {
      const count = randInt(1, 4);
      for (let p = 0; p < count; p++) {
        playlistRows.push([listenerId, pick(PLAYLIST_NAMES), "Auto-generated playlist", randInt(0, 1)]);
        playlistOwners.push(listenerId);
      }
    }
    await conn.query("INSERT INTO playlist (user_id, name, description, is_public) VALUES ?", [playlistRows]);
    const playlistIds = Array.from({ length: playlistRows.length }, (_, i) => i + 1);

    const playlistSongRows: [number, number][] = [];
    for (const playlistId of playlistIds) {
      const chosen = pickMany(songIds, randInt(2, 8));
      for (const songId of chosen) {
        playlistSongRows.push([playlistId, songId]);
      }
    }
    await conn.query("INSERT INTO playlist_song (playlist_id, song_id) VALUES ?", [playlistSongRows]);

    const followPairs = new Set<string>();
    const followRows: [number, number][] = [];
    const allUserIds = [...listenerIds, ...artistIds];
    const targetFollows = totalUsers * 3;
    let guard = 0;
    while (followRows.length < targetFollows && guard < targetFollows * 5) {
      guard++;
      const follower = pick(allUserIds);
      const followed = pick(allUserIds);
      if (follower === followed) continue;
      const key = `${follower}-${followed}`;
      if (followPairs.has(key)) continue;
      followPairs.add(key);
      followRows.push([follower, followed]);
    }
    await conn.query("INSERT INTO follow (follower_id, followed_id) VALUES ?", [followRows]);

    await conn.commit();

    return {
      users: totalUsers,
      listeners: listenerCount,
      artists: artistCount,
      albums: albumCount,
      songs: songRows.length,
      playlists: playlistRows.length,
      follows: followRows.length,
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
