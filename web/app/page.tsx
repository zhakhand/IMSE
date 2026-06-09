import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AdminPanel } from "@/components/AdminPanel";
import { pingMariaDB } from "@/lib/mariadb";
import { pingMongoDB } from "@/lib/mongodb";
import { getMode } from "@/lib/appState";

export const dynamic = "force-dynamic";

async function getStatus() {
  let mariadb = false;
  let mongodb = false;
  try {
    mariadb = await pingMariaDB();
  } catch {
    mariadb = false;
  }
  try {
    mongodb = await pingMongoDB();
  } catch {
    mongodb = false;
  }
  return { mariadb, mongodb, dbMode: await getMode() };
}

function StatusBadge({ ok }: { ok: boolean }) {
  return (
    <Badge variant={ok ? "default" : "destructive"}>
      {ok ? "Connected" : "Unreachable"}
    </Badge>
  );
}

export default async function Home() {
  const status = await getStatus();

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Spotify IMSE — Group 34</h1>
        <p className="text-muted-foreground">
          Milestone 2 web system. Active database mode:{" "}
          <Badge variant="secondary" className="uppercase">{status.dbMode}</Badge>
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Database Connections</CardTitle>
          <CardDescription>Live health check of both databases.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-medium">MariaDB (RDBMS)</span>
            <StatusBadge ok={status.mariadb} />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium">MongoDB (NoSQL)</span>
            <StatusBadge ok={status.mongodb} />
          </div>
        </CardContent>
      </Card>

      <AdminPanel />

      <Card>
        <CardHeader>
          <CardTitle>Features</CardTitle>
          <CardDescription>Per-student use cases and analytics.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Link className="underline underline-offset-4" href="/student1">
            Student 1 — Register Listener &amp; Regional Engagement
          </Link>
          <Link className="underline underline-offset-4" href="/student2">
            Student 2 — Create Playlist &amp; Playlist Activity
          </Link>
          <Link className="underline underline-offset-4" href="/student3">
            Student 3 — Add Album &amp; Artist Collaborations
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
