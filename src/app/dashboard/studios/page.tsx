"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, PlusCircle, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  API_BASE_URL,
  getAccessToken,
  getApiErrorMessage,
  readApiJson,
} from "@/app/lib/api";
import type { Studio } from "@/data/studios";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function DashboardStudiosPage() {
  const [studios, setStudios] = useState<Studio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Studio | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMyStudios = useCallback(async () => {
    try {
      const token = await getAccessToken();
      const response = await fetch(`${API_BASE_URL}/api/my-studios`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await readApiJson<Studio[]>(response);
      if (!response.ok) {
        throw new Error(getApiErrorMessage(data) || "Failed to load studios");
      }
      setStudios(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchMyStudios);
  }, [fetchMyStudios]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const token = await getAccessToken();
      const response = await fetch(
        `${API_BASE_URL}/api/studios/${deleteTarget.id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await readApiJson<unknown>(response);
      if (!response.ok) {
        throw new Error(getApiErrorMessage(data) || "Failed to delete studio");
      }
      setStudios((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      toast.success("Studio deleted");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Studios
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Spaces you host on StudioSpace.
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            href="/myListing"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            Full Editor
          </Link>
          <Link
            href="/addStudio"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <PlusCircle size={15} />
            Add Studio
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-60 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void fetchMyStudios();
            }}
            className="mt-4 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Try Again
          </button>
        </div>
      ) : studios.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You haven&apos;t listed any studios yet.
          </p>
          <Link
            href="/addStudio"
            className="mt-4 inline-block rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Add Your First Studio
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {studios.map((studio) => (
            <div
              key={studio.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={studio.image}
                alt={studio.name}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-4">
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {studio.category}
                </span>
                <h2 className="mt-1 font-semibold text-slate-900 dark:text-white">
                  {studio.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {studio.location}
                </p>

                <div className="mt-2 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-slate-900 dark:text-white">
                    ${studio.price}/hr
                  </span>
                  <span className="flex items-center gap-1">
                    <Star size={13} className="fill-amber-400 text-amber-400" />
                    {Number(studio.rating ?? 0).toFixed(1)} (
                    {Number(studio.reviews ?? 0)})
                  </span>
                </div>

                <div className="mt-4 flex gap-2 pt-2">
                  <Link
                    href={`/studios/${studio.id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ExternalLink size={13} />
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(studio)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
                  >
                    <Trash2 size={13} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Studio?</DialogTitle>
            <DialogDescription>
              Delete &ldquo;{deleteTarget?.name}&rdquo;? Active bookings for
              this studio will be cancelled.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={() => void handleDelete()}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
