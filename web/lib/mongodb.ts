import { MongoClient, Db } from "mongodb";

declare global {
  var mongoClient: MongoClient | undefined;
}

function buildUri(): string {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }
  const host = process.env.MONGODB_HOST ?? "localhost";
  const port = process.env.MONGODB_PORT ?? "27017";
  const user = process.env.MONGODB_USER ?? "admin";
  const password = process.env.MONGODB_PASSWORD ?? "admin123";
  return `mongodb://${user}:${password}@${host}:${port}/?authSource=admin`;
}

const client: MongoClient = global.mongoClient ?? new MongoClient(buildUri());

if (process.env.NODE_ENV !== "production") {
  global.mongoClient = client;
}

export async function getDb(): Promise<Db> {
  await client.connect();
  return client.db(process.env.MONGODB_DATABASE ?? "spotify_nosql");
}

export async function pingMongoDB(): Promise<boolean> {
  const db = await getDb();
  await db.command({ ping: 1 });
  return true;
}
