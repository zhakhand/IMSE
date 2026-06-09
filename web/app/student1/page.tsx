"use client";

import { useState, useEffect } from "react";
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
import { REGIONS } from "@/lib/constants";

type AnalyticsRow = {
  region: string;
  listener_count: number;
  playlist_count: number;
  avg_playlists_per_listener: string | number;
  premium_listeners: number;
  most_recent_signup: string | null;
};

const MEMBERSHIP_OPTIONS = [
  { value: "all", label: "All listeners" },
  { value: "premium", label: "Premium only" },
  { value: "free", label: "Free only" },
];

export default function Student1Page() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [region, setRegion] = useState(REGIONS[0]);
  const [submitting, setSubmitting] = useState(false);

  const [membership, setMembership] = useState("all");
  const [rows, setRows] = useState<AnalyticsRow[]>([]);
  const [loadingReport, setLoadingReport] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  const [mode, setMode] = useState<"sql" | "nosql">("sql");

  useEffect(() => {
    fetch("/api/admin/status")
      .then((res) => res.json())
      .then((data) => setMode(data.dbMode === "nosql" ? "nosql" : "sql"))
      .catch(() => setMode("sql"));
  }, []);

  const apiBase = mode === "nosql" ? "/api/nosql/student1" : "/api/student1";

  async function loadReport(targetMembership: string) {
    setLoadingReport(true);
    try {
      const res = await fetch(`${apiBase}/analytics?membership=${encodeURIComponent(targetMembership)}`);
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

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${apiBase}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, region }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Registration failed");
      toast.success(`Registered ${data.username} (${data.region})`);
      setUsername("");
      setEmail("");
      setPassword("");
      if (hasRun) {
        await loadReport(membership);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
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
          <h1 className="text-3xl font-bold">Student 1 — Oleksandr Burtyn</h1>
          <Badge variant="secondary" className="uppercase">{mode}</Badge>
        </div>
        <p className="text-muted-foreground">Register as a New Listener &amp; Regional Engagement report.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Register as a New Listener</CardTitle>
          <CardDescription>
            Creates a User, a Listener, and a default &quot;Liked Songs&quot; playlist.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="username">Username</Label>
              <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label>Region</Label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REGIONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Registering…" : "Register Listener"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Regional Engagement Overview</CardTitle>
          <CardDescription>
            Listener and playlist activity aggregated and compared across all regions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end gap-3">
            <div className="grid gap-2">
              <Label>Membership filter</Label>
              <Select value={membership} onValueChange={setMembership}>
                <SelectTrigger className="w-56">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MEMBERSHIP_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="secondary" onClick={() => loadReport(membership)} disabled={loadingReport}>
              {loadingReport ? "Running…" : "Run Report"}
            </Button>
          </div>

          {hasRun && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Region</TableHead>
                  <TableHead className="text-right">Listeners</TableHead>
                  <TableHead className="text-right">Playlists</TableHead>
                  <TableHead className="text-right">Avg Playlists / Listener</TableHead>
                  <TableHead className="text-right">Premium</TableHead>
                  <TableHead>Most Recent Signup</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      No data for this filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow key={row.region}>
                      <TableCell className="font-medium">{row.region}</TableCell>
                      <TableCell className="text-right">{row.listener_count}</TableCell>
                      <TableCell className="text-right">{row.playlist_count}</TableCell>
                      <TableCell className="text-right">{row.avg_playlists_per_listener}</TableCell>
                      <TableCell className="text-right">{row.premium_listeners}</TableCell>
                      <TableCell>
                        {row.most_recent_signup
                          ? new Date(row.most_recent_signup).toLocaleString()
                          : "—"}
                      </TableCell>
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
