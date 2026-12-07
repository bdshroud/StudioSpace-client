"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { API_BASE_URL, getAccessToken } from "../../lib/api";

type HostBooking = {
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
    location?: string;
    price?: number;
  } | null;
  guest?: {
    id: string;
    name: string;
    email: string;
  } | null;
};

const statusStyles: Record<string, string> = {
  Pending:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400",
  Confirmed:
    "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400",
  Cancelled: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
};

export default function HostBookingsPage() {
  const [bookings, setBookings] = useState<HostBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"All" | "Pending" | "Confirmed" | "Cancelled">("All");

  const fetchHostBookings = useCallback(async () => {
    try {
      const token = await getAccessToken();
      const response = await fetch(`${API_BASE_URL}/api/host-bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch incoming studio booking requests");
      }

      const data: unknown = await response.json();
      setBookings(Array.isArray(data) ? (data as HostBooking[]) : []);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchHostBookings);
  }, [fetchHostBookings]);

  const handleStatusChange = async (
    bookingId: string,
    status: "Confirmed" | "Cancelled"
  ) => {
    try {
      setUpdatingId(bookingId);
      const token = await getAccessToken();
      const response = await fetch(
        `${API_BASE_URL}/api/bookings/${bookingId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setBookings((prev) =>
        prev.map((item) =>
          item._id === bookingId ? { ...item, status } : item
        )
      );
      toast.success(`Booking ${status.toLowerCase()}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const visible =
    filter === "All" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Incoming Host Requests
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Review, confirm, or decline reservations made for studios you host.
          </p>
        </div>

        {!loading && !error && bookings.length > 0 && (
          <div className="flex flex-wrap gap-2 text-xs font-medium">
            {(["All", "Pending", "Confirmed", "Cancelled"] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-full border px-3 py-1.5 transition ${
                    filter === tab
                      ? "border-emerald-500 bg-emerald-500 text-[#04100e]"
                      : "border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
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
              void fetchHostBookings();
            }}
            className="mt-4 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Try Again
          </button>
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No booking requests for your studios yet.
          </p>
          <Link
            href="/addStudio"
            className="mt-4 inline-block rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            List a Studio
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Studio</th>
                <th className="px-4 py-3">Guest</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Estimate</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visible.map((booking) => (
                <tr
                  key={booking._id}
                  className="bg-white dark:bg-slate-950/50"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/studios/${booking.studioId}`}
                      className="font-medium text-slate-900 hover:text-emerald-600 dark:text-white"
                    >
                      {booking.studio?.name || `Studio ${booking.studioId}`}
                    </Link>
                    {booking.notes && (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Note: {booking.notes}
                      </p>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {booking.guest?.name || "Guest User"}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {booking.guest?.email || "—"}
                    </p>
                  </td>

                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    <p>{booking.date}</p>
                    <p className="text-xs text-slate-500">
                      {booking.time}
                      {booking.durationHours
                        ? ` · ${booking.durationHours}h`
                        : ""}
                    </p>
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
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {booking.status === "Pending" && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleStatusChange(booking._id, "Confirmed")
                          }
                          disabled={updatingId === booking._id}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <Check size={13} />
                          Confirm
                        </button>
                      )}

                      {["Pending", "Confirmed"].includes(booking.status) && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleStatusChange(booking._id, "Cancelled")
                          }
                          disabled={updatingId === booking._id}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-50"
                        >
                          <X size={13} />
                          Decline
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
    </div>
  );
}
