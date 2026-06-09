"use client";

import { useState } from "react";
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

export function AdminPanel() {
  const [seeding, setSeeding] = useState(false);
  const [summary, setSummary] = useState<SeedSummary | null>(null);

  async function handleSeed() {
    setSeeding(true);
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Seeding failed");
      }
      setSummary(data.summary);
      toast.success("Database populated with randomized data.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Seeding failed");
    } finally {
      setSeeding(false);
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
        <Button onClick={handleSeed} disabled={seeding}>
          {seeding ? "Importing…" : "Import Data"}
        </Button>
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
      </CardContent>
    </Card>
  );
}
