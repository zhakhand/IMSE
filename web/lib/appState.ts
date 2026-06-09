import { getDb } from "@/lib/mongodb";

export type DbMode = "sql" | "nosql";

const STATE_COLLECTION = "app_state";
const MODE_ID = "db_mode";

export async function getMode(): Promise<DbMode> {
  try {
    const db = await getDb();
    const doc = await db.collection(STATE_COLLECTION).findOne({ _id: MODE_ID as never });
    const value = (doc as { value?: string } | null)?.value;
    return value === "nosql" ? "nosql" : "sql";
  } catch {
    return "sql";
  }
}

export async function setMode(mode: DbMode): Promise<void> {
  const db = await getDb();
  await db
    .collection(STATE_COLLECTION)
    .updateOne({ _id: MODE_ID as never }, { $set: { value: mode } }, { upsert: true });
}
