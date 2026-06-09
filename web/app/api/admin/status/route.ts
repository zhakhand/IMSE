import { NextResponse } from "next/server";
import { pingMariaDB } from "@/lib/mariadb";
import { pingMongoDB } from "@/lib/mongodb";
import { getMode } from "@/lib/appState";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = {
    mariadb: false,
    mongodb: false,
    dbMode: await getMode(),
  };

  try {
    result.mariadb = await pingMariaDB();
  } catch {
    result.mariadb = false;
  }

  try {
    result.mongodb = await pingMongoDB();
  } catch {
    result.mongodb = false;
  }

  return NextResponse.json(result);
}
