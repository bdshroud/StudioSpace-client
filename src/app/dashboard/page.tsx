"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarCheck2,
  CalendarDays,
  Compass,
  DollarSign,
  PlusCircle,
  Shield,
} from "lucide-react";
import { API_BASE_URL, getAccessToken } from "../lib/api";
import { authClient } from "../lib/auth-client";

type DashboardStats = {
  role: string;
  myBookingsCount: number;
  pendingBookingsCount: number;
  confirmedBookingsCount: number;
  myStudiosCount: number;
  hostRequestsCount: number;
  hostPendingRequestsCount: number;
  hostConfirmedCount: number;
  totalReviewsCount: number;
  estimatedEarnings: number;
};

const quickLinks = [
  {
    label: "Explore Studios",
    href: "/explore",
    icon: Compass,
    description: "Browse creative spaces by category and price.",
  },
  {
    label: "Add New Studio",
    href: "/addStudio",
    icon: PlusCircle,
    description: "Publish a studio listing with gallery and amenities.",
  },
  {
    label: "My Bookings",
    href: "/dashboard/bookings",
    icon: CalendarDays,
    description: "Track and manage your studio reservations.",
  },
  {
    label: "Host Requests",
    href: "/dashboard/host-bookings",
    icon: CalendarCheck2,
    description: "Confirm or decline guest requests for your studios.",
  },
  {
    label: "My Studios",
    href: "/dashboard/studios",
    icon: Building2,
    description: "Edit pricing, capacity, and details for your listings.",
  },
  {
    label: "How It Works",
    href: "/how-it-works",
    icon: BookOpen,
    description: "Review the StudioSpace booking flow and guarantees.",
  },
];

export default function DashboardPage() {
  const { data: session } = authClient.useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      const token = await getAccessToken();
      const response = await fetch(`${API_BASE_URL}/api/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = (await response.json()) as DashboardStats;
        setStats(data);
      }
    } catch {
      // Keep quick links usable even if backend is temporarily unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadStats);
  }, [loadStats]);

  const userName = session?.user?.name?.trim() || "Creator";
  const isAdmin = stats?.role === "admin";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {userName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Manage your bookings, studio listings, and incoming host requests
            from one workspace.
          </p>
        </div>

        {isAdmin && (
          <Link
            href="/dashboard/users"
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
          >
            <Shield size={15} />
            Admin Panel
          </Link>
        )}
      </div>

      {/* KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>My Bookings</span>
            <CalendarDays size={16} className="text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {loading ? "—" : stats?.myBookingsCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {loading
              ? "Loading..."
              : `${stats?.confirmedBookingsCount ?? 0} confirmed · ${
                  stats?.pendingBookingsCount ?? 0
                } pending`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>My Studios</span>
            <Building2 size={16} className="text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {loading ? "—" : stats?.myStudiosCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {loading
              ? "Loading..."
              : `${stats?.totalReviewsCount ?? 0} total guest reviews`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Host Requests</span>
            <CalendarCheck2 size={16} className="text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {loading ? "—" : stats?.hostRequestsCount ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {loading
              ? "Loading..."
              : `${stats?.hostPendingRequestsCount ?? 0} awaiting approval`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Confirmed Earnings</span>
            <DollarSign size={16} className="text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {loading ? "—" : `$${(stats?.estimatedEarnings ?? 0).toFixed(0)}`}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {loading
              ? "Loading..."
              : `Across ${stats?.hostConfirmedCount ?? 0} confirmed bookings`}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Quick Actions
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-400 hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/40"
              >
                <span className="grid size-9 place-items-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                  <Icon size={18} />
                </span>

                <span className="mt-3 flex items-center gap-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {item.label}
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </span>

                <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                  {item.description}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
