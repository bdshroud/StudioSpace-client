"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { API_BASE_URL, getAccessToken } from "../../lib/api";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "host" | "admin";
  studiosCount: number;
  bookingsCount: number;
  createdAt?: string | null;
};

type AdminResponse = {
  users: AdminUser[];
  summary: {
    totalUsers: number;
    totalStudios: number;
    totalBookings: number;
  };
};

export default function ManageUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [summary, setSummary] = useState<AdminResponse["summary"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      const token = await getAccessToken();
      const response = await fetch(`${API_BASE_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 403) {
        setForbidden(true);
        setError("");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load platform users");
      }

      const data = (await response.json()) as AdminResponse;
      setUsers(Array.isArray(data.users) ? data.users : []);
      setSummary(data.summary ?? null);
      setForbidden(false);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchUsers);
  }, [fetchUsers]);

  const handleRoleUpdate = async (
    userId: string,
    role: "user" | "host" | "admin"
  ) => {
    try {
      setUpdatingId(userId);
      const token = await getAccessToken();
      const response = await fetch(
        `${API_BASE_URL}/api/admin/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role }),
        }
      );

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || "Failed to update role");
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role } : u))
      );
      toast.success(`Updated role to ${role}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Role update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-48 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900" />
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
          <ShieldAlert size={24} />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
          Administrator Access Required
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Only accounts with the administrator role can manage platform users
          and roles. Configure <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">ADMIN_EMAILS</code> in your server environment to grant access.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-4xl rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
        <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void fetchUsers();
          }}
          className="mt-4 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  const query = search.trim().toLowerCase();
  const filteredUsers = query
    ? users.filter(
        (u) =>
          u.name.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query) ||
          u.role.toLowerCase().includes(query)
      )
    : users;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Manage Users
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Review registered accounts and manage creator, host, and admin roles.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, role..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
        </div>
      </div>

      {summary && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Users
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {summary.totalUsers}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Studios
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {summary.totalStudios}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Bookings
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {summary.totalBookings}
            </p>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Studios</th>
              <th className="px-4 py-3">Bookings</th>
              <th className="px-4 py-3">Role</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="bg-white dark:bg-slate-950/50">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900 dark:text-white">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {user.email}
                  </p>
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {user.studiosCount}
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {user.bookingsCount}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={user.role}
                    disabled={updatingId === user.id}
                    aria-label={`Role for ${user.email}`}
                    onChange={(e) =>
                      void handleRoleUpdate(
                        user.id,
                        e.target.value as "user" | "host" | "admin"
                      )
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <option value="user">Creator (user)</option>
                    <option value="host">Host</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
