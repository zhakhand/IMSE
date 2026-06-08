# NoSQL Schema Design (MongoDB)

This document outlines the NoSQL schema design for the migration from the MariaDB Spotify database. The design prioritizes query performance and semantic integrity through denormalization, embedding, and referencing.

## Collections Overview

### 1. `users` Collection
Combines `user`, `listener`, `artist`, and `subscription` tables.

**Design Decisions:**
- **Denormalization:** Embedded `listener` and `artist` specific fields directly into the user document. This eliminates the need for joins when fetching a user profile.
- **Schemaless Advantage:** Users can have an `artist_info` object, a `listener_info` object, or both, without requiring nullable columns or separate tables.
- **Subscription Embedding:** Since a subscription belongs to exactly one listener, it is embedded within the `listener_info`.

**Key Handling:**
- **Primary Key:** MongoDB `_id` (ObjectID).
- **Referential Key:** `rdbms_id` is retained to maintain compatibility with existing RDBMS references during the migration phase.

```json
{
  "_id": "ObjectId",
  "rdbms_id": 1,
  "username": "johndoe",
  "email": "john@example.com",
  "follower_count": 120,
  "join_date": "2023-01-01T00:00:00Z",
  "listener_info": {
    "region": "North America",
    "premium_status": true,
    "subscription": {
      "type": "Family",
      "billing_fee": 14.99,
      "billing_date": "2023-06-01",
      "payment_status": true
    }
  },
  "artist_info": {
    "artist_bio": "Indie rock artist from Seattle.",
    "verified_status": true
  },
  "following": [2, 5, 10], // Array of rdbms_id or ObjectId
  "followers": [3, 7]
}
```

### 2. `albums` Collection
Combines `album`, `song`, and `album_artist` / `song_artist` associations.

**Design Decisions:**
- **Embedding (1-to-N):** Songs are embedded within the album document. Songs are rarely accessed without their album context (title, release date, genre).
- **N-side Referencing:** Artists are referenced by their ID in both the album and individual songs to avoid duplicating large artist profiles while maintaining the M-to-N relationship.

**Key Handling:**
- **Foreign Keys:** `artist_id` and `album_id` are replaced by arrays of IDs or direct embedding.

```json
{
  "_id": "ObjectId",
  "rdbms_id": 101,
  "title": "Midnight City",
  "release_date": "2021-05-20",
  "genre": "Synthwave",
  "artists": [50, 51], // IDs of artist users
  "songs": [
    {
      "rdbms_id": 501,
      "title": "Neon Lights",
      "duration": 210,
      "bpm": 120,
      "artists": [50]
    },
    {
      "rdbms_id": 502,
      "title": "Retro Night",
      "duration": 185,
      "bpm": 128,
      "artists": [50, 51]
    }
  ]
}
```

### 3. `playlists` Collection
Maps the `playlist` and `playlist_song` tables.

**Design Decisions:**
- **N-side Referencing:** Instead of embedding entire song objects, we store an array of `song_ids`. This is because songs are "shared" across many playlists. If a song's metadata (e.g., title) changes, it only needs to be updated in the `albums` collection.
- **Functionality Preservation:** Preserves the many-to-many relationship between playlists and songs without the overhead of a join table.

```json
{
  "_id": "ObjectId",
  "rdbms_id": 10,
  "user_id": 1, // Owner
  "name": "Gym Mix",
  "description": "High energy tracks",
  "is_public": true,
  "songs": [501, 505, 610] // Array of song rdbms_ids
}
```

## Summary of Key Transformations

| RDBMS Concept | NoSQL Implementation | Reason |
| :--- | :--- | :--- |
| **Primary Keys** | Replaced by `_id` | Native MongoDB indexing. |
| **Foreign Keys** | Replaced by Embedding/Arrays | Removes join overhead; improves read performance. |
| **Join Tables** | Replaced by Arrays of IDs | Denormalization simplifies the schema. |
| **Normalization** | Replaced by Denormalization | Optimizes for the identified Spotify-like access patterns. |
| **Data Types** | Schemaless / Flexible | Allows different user types in one collection. |
