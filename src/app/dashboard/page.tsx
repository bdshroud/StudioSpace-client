import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Compass,
  PlusCircle,
} from "lucide-react";

const quickLinks = [
  {
    label: "Explore Studios",
    href: "/explore",
    icon: Compass,
    description: "Browse all available studio spaces.",
  },
  {
    label: "Add New Studio",
    href: "/addStudio",
    icon: PlusCircle,
    description: "List your studio on StudioSpace.",
  },
  {
    label: "My Bookings",
    href: "/myBookings",
    icon: CalendarDays,
    description: "View and manage your reservations.",
  },
  {
    label: "How It Works",
    href: "/how-it-works",
    icon: BookOpen,
    description: "Guides, steps and FAQs.",
  },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Dashboard
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Welcome back — manage your studios, bookings and applications from
        here.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl border border-slate-200 p-4 transition-colors hover:border-emerald-400 hover:bg-emerald-50/50 dark:border-slate-800 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/40"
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
  );
}
