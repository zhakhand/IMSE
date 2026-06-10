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

type Artist = { id: number; username: string };
type SongRow = { title: string; duration: string; bpm: string };
type ReportRow = { username: string; collab_songs: number; albums: number; percentage: number };

export default function Student3Page() {
  const [mode, setMode] = useState<"sql" | "nosql">("sql");
  const apiBase = mode === "nosql" ? "/api/nosql/student3" : "/api/student3";

  const [artists, setArtists] = useState<Artist[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [selectedArtists, setSelectedArtists] = useState<Set<number>>(new Set());
  const [songRows, setSongRows] = useState<SongRow[]>([{ title: "", duration: "", bpm: "" }]);
  const [submitting, setSubmitting] = useState(false);

  const [filterGenre, setFilterGenre] = useState("all");
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [loadingReport, setLoadingReport] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  const loadOptions = useCallback(async (base: string) => {
    try {
      const res = await fetch(`${base}/options`);
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Failed to load options");
      setArtists(data.artists);
      setGenres(data.genres);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load options");
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/status")
      .then((res) => res.json())
      .then((data) => {
        const m = data.dbMode === "nosql" ? "nosql" : "sql";
        setMode(m);
        loadOptions(m === "nosql" ? "/api/nosql/student3" : "/api/student3");
      })
      .catch(() => setMode("sql"));
  }, [loadOptions]);

  function toggleArtist(id: number) {
    setSelectedArtists((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function updateSong(index: number, field: keyof SongRow, value: string) {
    setSongRows((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  function addSongRow() {
    setSongRows((prev) => [...prev, { title: "", duration: "", bpm: "" }]);
  }

  function removeSongRow(index: number) {
    setSongRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  }

  async function loadReport(targetGenre: string) {
    setLoadingReport(true);
    try {
      const res = await fetch(`${apiBase}/analytics?genre=${encodeURIComponent(targetGenre)}`);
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

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (selectedArtists.size < 1) {
      toast.error("Select at least one artist");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${apiBase}/album`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          genre,
          artistIds: Array.from(selectedArtists),
          songs: songRows.map((s) => ({
            title: s.title,
            duration: Number(s.duration) || 0,
            bpm: Number(s.bpm) || 0,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Failed to add album");
      toast.success(`Added "${title}" with ${data.songCount} songs and ${data.artistCount} artists`);
      setTitle("");
      setGenre("");
      setSelectedArtists(new Set());
      setSongRows([{ title: "", duration: "", bpm: "" }]);
      await loadOptions(apiBase);
      if (hasRun) await loadReport(filterGenre);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add album");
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
          <h1 className="text-3xl font-bold">Student 3 — Dinmukhamed Zhakhan</h1>
          <Badge variant="secondary" className="uppercase">{mode}</Badge>
        </div>
        <p className="text-muted-foreground">Add an album featuring other artists &amp; collaboration report.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add an Album</CardTitle>
          <CardDescription>
            A new album featuring multiple artists. Selected artists perform on every song of the album.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Album title</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="genre">Genre</Label>
              <Input id="genre" value={genre} onChange={(e) => setGenre(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label>Featuring artists ({selectedArtists.size} selected)</Label>
              <div className="max-h-56 overflow-y-auto rounded-md border p-2 space-y-1">
                {artists.map((a) => (
                  <label key={a.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedArtists.has(a.id)}
                      onChange={() => toggleArtist(a.id)}
                    />
                    {a.username}
                  </label>
                ))}
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Songs</Label>
              <div className="space-y-2">
                {songRows.map((song, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Input
                      placeholder="Title"
                      value={song.title}
                      onChange={(e) => updateSong(i, "title", e.target.value)}
                    />
                    <Input
                      className="w-28"
                      type="number"
                      placeholder="Duration (s)"
                      value={song.duration}
                      onChange={(e) => updateSong(i, "duration", e.target.value)}
                    />
                    <Input
                      className="w-20"
                      type="number"
                      placeholder="BPM"
                      value={song.bpm}
                      onChange={(e) => updateSong(i, "bpm", e.target.value)}
                    />
                    <Button type="button" variant="ghost" onClick={() => removeSongRow(i)}>
                      ✕
                    </Button>
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" onClick={addSongRow} className="w-fit">
                + Add song
              </Button>
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Adding…" : "Add Album"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Artist Collaboration Report</CardTitle>
          <CardDescription>
            Collaborative songs (songs with more than one artist) and albums, aggregated per artist.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end gap-3">
            <div className="grid gap-2">
              <Label>Genre filter</Label>
              <Select value={filterGenre} onValueChange={setFilterGenre}>
                <SelectTrigger className="w-56">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All genres</SelectItem>
                  {genres.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="secondary" onClick={() => loadReport(filterGenre)} disabled={loadingReport}>
              {loadingReport ? "Running…" : "Run Report"}
            </Button>
          </div>

          {hasRun && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Artist</TableHead>
                  <TableHead className="text-right">Collaborative Songs</TableHead>
                  <TableHead className="text-right">Albums</TableHead>
                  <TableHead className="text-right">Involvement (%)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      No collaborations for this filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow key={row.username}>
                      <TableCell className="font-medium">{row.username}</TableCell>
                      <TableCell className="text-right">{row.collab_songs}</TableCell>
                      <TableCell className="text-right">{row.albums}</TableCell>
                      <TableCell className="text-right">{Number(row.percentage).toFixed(1)}%</TableCell>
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
