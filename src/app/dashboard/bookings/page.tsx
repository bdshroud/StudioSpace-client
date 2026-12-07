"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { API_BASE_URL, getAccessToken } from "../../lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type Booking = {
  _id: string;
  studioId: string;
  date: string;
  time: string;
  durationHours?: number;
  totalPrice?: number;
  status: string;
  studio?: {
    name?: string;
    title?: string;
    image?: string;
    location?: string;
  };
};

const statusStyles: Record<string, string> = {
  Pending:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400",
  Confirmed:
    "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400",
  Cancelled: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
};

export default function BookingsDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"All" | "Pending" | "Confirmed" | "Cancelled">("All");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    try {
      const token = await getAccessToken();
      const response = await fetch(`${API_BASE_URL}/api/my-bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch your booking requests");
      }

      const data: unknown = await response.json();
      setBookings(Array.isArray(data) ? (data as Booking[]) : []);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchBookings);
  }, [fetchBookings]);

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    const bookingId = cancelTarget._id;

    try {
      setCancellingId(bookingId);
      const token = await getAccessToken();
      const response = await fetch(
        `${API_BASE_URL}/api/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data: unknown = await response.json().catch(() => ({}));
      const message =
        data &&
        typeof data === "object" &&
        "message" in data &&
        typeof data.message === "string"
          ? data.message
          : "Cancellation failed";

      if (!response.ok) {
        throw new Error(message);
      }

      setBookings((prev) =>
        prev.map((booking) =>
          booking._id === bookingId
            ? { ...booking, status: "Cancelled" }
            : booking
        )
      );
      toast.success("Booking cancelled");
      setCancelTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setCancellingId(null);
    }
  };

  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const confirmedCount = bookings.filter((b) => b.status === "Confirmed").length;
  const cancelledCount = bookings.filter((b) => b.status === "Cancelled").length;

  const visibleBookings =
    filter === "All" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Your Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Booking requests you have sent to studios, and their status.
          </p>
        </div>

        {!loading && !error && bookings.length > 0 && (
          <div className="flex flex-wrap gap-2 text-xs font-medium">
            {(
              [
                { label: "All", count: bookings.length, cls: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200" },
                { label: "Pending", count: pendingCount, cls: "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400" },
                { label: "Confirmed", count: confirmedCount, cls: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400" },
                { label: "Cancelled", count: cancelledCount, cls: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400" },
              ] as const
            ).map((pill) => (
              <button
                key={pill.label}
                type="button"
                onClick={() => setFilter(pill.label)}
                className={`rounded-full px-3 py-1.5 transition ${pill.cls} ${
                  filter === pill.label ? "ring-2 ring-emerald-500" : "opacity-80 hover:opacity-100"
                }`}
              >
                {pill.label} {pill.count}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-16 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
          <button
            onClick={() => {
              setLoading(true);
              void fetchBookings();
            }}
            className="mt-4 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Try Again
          </button>
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You haven&apos;t requested any studio yet.
          </p>
          <Link
            href="/explore"
            className="mt-4 inline-block rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Explore Studios
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Studio</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visibleBookings.map((booking) => (
                <tr
                  key={booking._id}
                  className="bg-white dark:bg-slate-950/50"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900 dark:text-white">
                      {booking.studio?.name ||
                        booking.studio?.title ||
                        `Studio ${booking.studioId}`}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {booking.studio?.location || "Location not available"}
                    </p>
                  </td>

                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {booking.date}
                  </td>

                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {booking.time}
                    {booking.durationHours ? ` (${booking.durationHours}h)` : ""}
                  </td>

                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                    {typeof booking.totalPrice === "number"
                      ? `$${booking.totalPrice}`
                      : "—"}
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[booking.status] ??
                        "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/studios/${booking.studioId}`}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-emerald-600 transition-colors hover:bg-emerald-50 dark:hover:bg-emerald-950"
                      >
                        View
                      </Link>

                      {["Pending", "Confirmed"].includes(booking.status) && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(booking)}
                          disabled={cancellingId === booking._id}
                          className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-600 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Booking Request?</DialogTitle>
            <DialogDescription>
              Cancel your reservation for{" "}
              {cancelTarget?.studio?.name || `Studio ${cancelTarget?.studioId}`}{" "}
              on {cancelTarget?.date} at {cancelTarget?.time}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCancelTarget(null)}
            >
              Keep Booking
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={Boolean(cancellingId)}
              onClick={() => void confirmCancel()}
            >
              {cancellingId ? "Cancelling..." : "Cancel Booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
