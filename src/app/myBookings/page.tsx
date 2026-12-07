"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { API_BASE_URL, getAccessToken } from "../lib/api";
import { toast } from "sonner";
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
  notes?: string;
  status: string;
  studio?: {
    name?: string;
    title?: string;
    image?: string;
    location?: string;
    price?: number;
  };
};

type FilterTab = "All" | "Pending" | "Confirmed" | "Cancelled";

function BookingsContent() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<FilterTab>("All");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchBookings = useCallback(async () => {
    try {
      const token = await getAccessToken();
      const response = await fetch(`${API_BASE_URL}/api/my-bookings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch bookings");
      }

      const data = await response.json();
      setBookings(Array.isArray(data) ? data : []);
      setError("");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchBookings);
  }, [fetchBookings]);

  const confirmCancel = async () => {
    if (!cancelTarget) return;

    try {
      setCancelling(true);
      const token = await getAccessToken();
      const response = await fetch(
        `${API_BASE_URL}/api/bookings/${cancelTarget._id}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      setBookings((prev) =>
        prev.map((booking) =>
          booking._id === cancelTarget._id
            ? { ...booking, status: "Cancelled" }
            : booking
        )
      );
      toast.success("Booking cancelled");
      setCancelTarget(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="h-9 w-56 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800"
            >
              <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-4 p-5">
                <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-10 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
        <h2 className="mb-3 text-2xl font-bold text-slate-900 dark:text-white">
          Something went wrong
        </h2>
        <p className="mb-6 text-slate-500 dark:text-slate-400">{error}</p>

        <button
          onClick={() => {
            setLoading(true);
            void fetchBookings();
          }}
          className="rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  const filteredBookings =
    filter === "All"
      ? bookings
      : bookings.filter((booking) => booking.status === filter);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            StudioSpace
          </p>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl lg:text-4xl">
            My Bookings
          </h1>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Manage and track your studio reservations.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-6 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Total Bookings
          </p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {bookings.length}
          </p>
        </div>
      </div>

      {bookings.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {(["All", "Pending", "Confirmed", "Cancelled"] as const).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  filter === tab
                    ? "border-emerald-500 bg-emerald-500 text-[#04100e]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-emerald-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900 sm:py-20">
          <h2 className="mb-3 text-xl font-bold text-slate-800 dark:text-white sm:text-2xl">
            No bookings yet
          </h2>

          <p className="mb-6 text-slate-500 dark:text-slate-400">
            You have not booked any studio yet.
          </p>

          <Link
            href="/explore"
            className="inline-block rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
          >
            Explore Studios
          </Link>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          No {filter.toLowerCase()} bookings found.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBookings.map((booking) => (
            <article
              key={booking._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              {booking.studio?.image ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={booking.studio.image}
                  alt={
                    booking.studio.name || booking.studio.title || "Studio"
                  }
                  width={800}
                  height={500}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/10] items-center justify-center bg-slate-100 text-slate-400 dark:bg-slate-800">
                  Studio Image
                </div>
              )}

              <div className="flex flex-1 flex-col space-y-4 p-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                    {booking.studio?.name ||
                      booking.studio?.title ||
                      `Studio ${booking.studioId}`}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {booking.studio?.location || "Location not available"}
                  </p>
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
                  <p className="flex justify-between gap-4">
                    <span className="text-slate-500 dark:text-slate-400">
                      Booking Date
                    </span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {booking.date}
                    </span>
                  </p>

                  <p className="flex justify-between gap-4">
                    <span className="text-slate-500 dark:text-slate-400">
                      Start Time
                    </span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {booking.time}
                      {booking.durationHours
                        ? ` (${booking.durationHours}h)`
                        : ""}
                    </span>
                  </p>

                  {typeof booking.totalPrice === "number" && (
                    <p className="flex justify-between gap-4">
                      <span className="text-slate-500 dark:text-slate-400">
                        Total Estimate
                      </span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        ${booking.totalPrice}
                      </span>
                    </p>
                  )}
                </div>

                {booking.notes && (
                  <p className="rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                    Note: {booking.notes}
                  </p>
                )}

                <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    Status
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      booking.status === "Confirmed"
                        ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                        : booking.status === "Cancelled"
                          ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
                          : "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="mt-auto flex gap-2 pt-2">
                  <Link
                    href={`/studios/${booking.studioId}`}
                    className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    View Studio
                  </Link>

                  {["Pending", "Confirmed"].includes(booking.status) && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(booking)}
                      className="flex-1 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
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
            <DialogTitle>Cancel Reservation?</DialogTitle>
            <DialogDescription>
              Cancel booking for{" "}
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
              disabled={cancelling}
              onClick={() => void confirmCancel()}
            >
              {cancelling ? "Cancelling..." : "Cancel Booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <main className="flex-1">
        <BookingsContent />
      </main>
      <Footer />
    </div>
  );
}
