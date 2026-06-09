"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

type Listener = { id: number; username: string };
type Song = { id: number; title: string; album: string };
type ReportRow = {
  region: string;
  playlist_count: number;
  total_songs: number;
  avg_songs_per_playlist: string | number;
  total_duration: number;
};

const VISIBILITY_OPTIONS = [
  { value: "all", label: "All playlists" },
  { value: "public", label: "Public only" },
  { value: "private", label: "Private only" },
];

export default function Student2Page() {
  const [mode, setMode] = useState<"sql" | "nosql">("sql");
  const apiBase = mode === "nosql" ? "/api/nosql/student2" : "/api/student2";

  const [listeners, setListeners] = useState<Listener[]>([]);
  const [songs, setSongs] = useState<Song[]>([]);
  const [userId, setUserId] = useState<string>("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState("private");
  const [selectedSongs, setSelectedSongs] = useState<Set<number>>(new Set());
  const [submitting, setSubmitting] = useState(false);

  const [filterVisibility, setFilterVisibility] = useState("all");
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [loadingReport, setLoadingReport] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  const loadOptions = useCallback(
    async (base: string) => {
      try {
        const res = await fetch(`${base}/options`);
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error ?? "Failed to load options");
        setListeners(data.listeners);
        setSongs(data.songs);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to load options");
      }
    },
    []
  );

  useEffect(() => {
    fetch("/api/admin/status")
      .then((res) => res.json())
      .then((data) => {
        const m = data.dbMode === "nosql" ? "nosql" : "sql";
        setMode(m);
        loadOptions(m === "nosql" ? "/api/nosql/student2" : "/api/student2");
      })
      .catch(() => setMode("sql"));
  }, [loadOptions]);

  function toggleSong(id: number) {
    setSelectedSongs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function loadReport(targetVisibility: string) {
    setLoadingReport(true);
    try {
      const res = await fetch(`${apiBase}/analytics?visibility=${encodeURIComponent(targetVisibility)}`);
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Report failed");
      setRows(data.rows);
      setHasRun(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Report failed");
    } finally {
      setLoadingReport(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) {
      toast.error("Select a listener");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${apiBase}/playlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: Number(userId),
          name,
          description,
          isPublic: visibility === "public",
          songIds: Array.from(selectedSongs),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Failed to create playlist");
      toast.success(`Created "${name}" with ${data.songCount} songs`);
      setName("");
      setDescription("");
      setSelectedSongs(new Set());
      if (hasRun) await loadReport(filterVisibility);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create playlist");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12 space-y-8">
      <div className="space-y-1">
        <Link href="/" className="text-sm underline underline-offset-4">
          ← Home
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold">Student 2 — Anastasiia Rykalova</h1>
          <Badge variant="secondary" className="uppercase">{mode}</Badge>
        </div>
        <p className="text-muted-foreground">Create a playlist and add songs &amp; playlist activity report.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create a Playlist</CardTitle>
          <CardDescription>A listener creates a new playlist and adds existing songs to it.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid gap-2">
              <Label>Listener</Label>
              <Select value={userId} onValueChange={setUserId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a listener" />
                </SelectTrigger>
                <SelectContent>
                  {listeners.map((l) => (
                    <SelectItem key={l.id} value={String(l.id)}>
                      {l.username}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="name">Playlist name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Visibility</Label>
              <Select value={visibility} onValueChange={setVisibility}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="public">Public</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Songs ({selectedSongs.size} selected)</Label>
              <div className="max-h-56 overflow-y-auto rounded-md border p-2 space-y-1">
                {songs.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedSongs.has(s.id)}
                      onChange={() => toggleSong(s.id)}
                    />
                    {s.title} <span className="text-muted-foreground">— {s.album}</span>
                  </label>
                ))}
              </div>
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating…" : "Create Playlist"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Playlist Activity by Region</CardTitle>
          <CardDescription>Playlist and song activity aggregated and compared across regions.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end gap-3">
            <div className="grid gap-2">
              <Label>Visibility filter</Label>
              <Select value={filterVisibility} onValueChange={setFilterVisibility}>
                <SelectTrigger className="w-56">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {VISIBILITY_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="secondary" onClick={() => loadReport(filterVisibility)} disabled={loadingReport}>
              {loadingReport ? "Running…" : "Run Report"}
            </Button>
          </div>

          {hasRun && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Region</TableHead>
                  <TableHead className="text-right">Playlists</TableHead>
                  <TableHead className="text-right">Total Songs</TableHead>
                  <TableHead className="text-right">Avg Songs / Playlist</TableHead>
                  <TableHead className="text-right">Total Duration (s)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No data for this filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow key={row.region}>
                      <TableCell className="font-medium">{row.region}</TableCell>
                      <TableCell className="text-right">{row.playlist_count}</TableCell>
                      <TableCell className="text-right">{row.total_songs}</TableCell>
                      <TableCell className="text-right">{row.avg_songs_per_playlist}</TableCell>
                      <TableCell className="text-right">{row.total_duration}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
