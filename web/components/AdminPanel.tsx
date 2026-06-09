"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

type SeedSummary = {
  users: number;
  listeners: number;
  artists: number;
  albums: number;
  songs: number;
  playlists: number;
  follows: number;
};

type MigrationSummary = {
  users: number;
  albums: number;
  playlists: number;
};

export function AdminPanel() {
  const [seeding, setSeeding] = useState(false);
  const [summary, setSummary] = useState<SeedSummary | null>(null);
  const [migrating, setMigrating] = useState(false);
  const [migration, setMigration] = useState<MigrationSummary | null>(null);
  const router = useRouter();

  async function handleSeed() {
    setSeeding(true);
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Seeding failed");
      }
      setSummary(data.summary);
      setMigration(null);
      toast.success("Database populated with randomized data. Mode: SQL.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Seeding failed");
    } finally {
      setSeeding(false);
    }
  }

  async function handleMigrate() {
    setMigrating(true);
    try {
      const res = await fetch("/api/admin/migrate", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Migration failed");
      }
      setMigration(data.summary);
      toast.success("Migrated to MongoDB. Mode: NoSQL.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Migration failed");
    } finally {
      setMigrating(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Admin</CardTitle>
        <CardDescription>
          Replace all existing data with a fresh randomized dataset.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleSeed} disabled={seeding || migrating}>
            {seeding ? "Importing…" : "Import Data (SQL)"}
          </Button>
          <Button variant="secondary" onClick={handleMigrate} disabled={seeding || migrating}>
            {migrating ? "Migrating…" : "Migrate to NoSQL"}
          </Button>
        </div>
        {summary && (
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:grid-cols-4">
            <span>Users: {summary.users}</span>
            <span>Listeners: {summary.listeners}</span>
            <span>Artists: {summary.artists}</span>
            <span>Albums: {summary.albums}</span>
            <span>Songs: {summary.songs}</span>
            <span>Playlists: {summary.playlists}</span>
            <span>Follows: {summary.follows}</span>
          </div>
        )}
        {migration && (
          <div className="text-sm text-muted-foreground">
            Migrated to MongoDB — users: {migration.users}, albums: {migration.albums}, playlists:{" "}
            {migration.playlists}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
