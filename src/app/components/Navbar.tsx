"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Sun,
  Moon,
  Menu,
  X,
  LayoutDashboard,
  PlusCircle,
  Building2,
  CalendarCheck2,
  CalendarDays,
  LogOut,
} from "lucide-react";
import { useTheme } from "../provider";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { authClient } from "../lib/auth-client";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const links = [
  { label: "Home", href: "/" },
  { label: "Explore Studios", href: "/explore" },
  { label: "My bookings", href: "/myBookings" },
  { label: "Add studio", href: "/addStudio" },
  { label: "My listing", href: "/myListing" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "About Us", href: "/about" },
];

const accountLinks = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Add New Studio",
    href: "/addStudio",
    icon: PlusCircle,
  },
  {
    label: "My Studio Listings",
    href: "/myListing",
    icon: Building2,
  },
  {
    label: "My Bookings",
    href: "/myBookings",
    icon: CalendarDays,
  },
  {
    label: "Host Requests",
    href: "/dashboard/host-bookings",
    icon: CalendarCheck2,
  },
];

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  // Hover opens the account menu; a short delay before closing lets the
  // pointer travel from the trigger into the (portaled) menu content.
  const openAccountMenu = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setAccountOpen(true);
  };

  const scheduleAccountClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setAccountOpen(false), 150);
  };

  const { resolvedTheme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const { data: session } = authClient.useSession();
  const user = session?.user;

  const avatarImage = user?.image?.trim();

  const avatarInitial =
    user?.name?.trim().charAt(0).toUpperCase() ||
    user?.email?.trim().charAt(0).toUpperCase() ||
    "U";

  const handleSignOut = async () => {
    // Close the menu immediately so the click always feels responsive.
    setAccountOpen(false);

    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          // Clear cached server components and send the user back home,
          // where the navbar shows the signed-out state (Sign in / Register).
          router.push("/");
          router.refresh();
        },
        onError: (ctx) => {
          console.error("Sign out failed:", ctx.error);
          toast.error(
            ctx.error?.message ?? "Could not sign out. Please try again."
          );
        },
      },
    });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-1 sm:gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 text-lg font-black text-[#04100e] sm:h-9 sm:w-9">
            S
          </span>

          <span className="text-base font-bold tracking-tight sm:text-lg lg:text-xl">
            <span className="text-emerald-400">Studio</span>
            <span className="text-slate-900 dark:text-white">Space</span>
          </span>
        </Link>

        <nav className="hidden min-w-0 items-center gap-3 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] md:flex md:gap-3 [&::-webkit-scrollbar]:hidden xl:gap-6">
          {links.map((l) => {
            const active = pathname === l.href;

            return (
              <Link
                key={l.label}
                href={l.href}
                className={`relative whitespace-nowrap py-2 text-[12px] font-medium transition-colors xl:text-sm ${
                  active
                    ? "text-emerald-600"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {l.label}

                {active && (
                  <span className="absolute -bottom-[2px] left-0 h-[2px] w-full rounded-full bg-emerald-400" />
                )}
              </Link>
            );
          })}
        </nav>

        {user ? (
          <div
            className="flex shrink-0 items-center gap-1 sm:gap-2"
            onMouseEnter={openAccountMenu}
            onMouseLeave={scheduleAccountClose}
          >
            <Popover open={accountOpen} onOpenChange={setAccountOpen}>
              <PopoverTrigger className="rounded-full outline-none ring-offset-2 transition hover:ring-2 hover:ring-emerald-400">
                <Avatar>
                  <AvatarFallback>{avatarInitial}</AvatarFallback>

                  {avatarImage && (
                    <AvatarImage
                      className="data-[loading]:invisible data-[error]:invisible"
                      keepMounted
                      referrerPolicy="no-referrer"
                      src={avatarImage}
                    />
                  )}
                </Avatar>
              </PopoverTrigger>

              <PopoverContent
                align="end"
                className="w-64 p-2"
                onMouseEnter={openAccountMenu}
                onMouseLeave={scheduleAccountClose}
              >
                <div className="border-b border-slate-200 px-3 py-3 dark:border-slate-700">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {user.name}
                  </p>
                  <p className="break-all text-sm text-muted-foreground">
                    {user.email}
                  </p>
                </div>

                <div className="space-y-1 py-2">
                  {accountLinks.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setAccountOpen(false)}
                        className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                          active
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                            : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        }`}
                      >
                        <Icon size={17} />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>

                <div className="border-t border-slate-200 pt-2 dark:border-slate-700">
                  <button
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <Link
              href="/signin"
              className={
                pathname === "/signin"
                  ? "whitespace-nowrap rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 px-5 py-2 text-xs font-semibold text-[#04100e] shadow-[0_0_25px_rgba(16,185,129,0.35)] transition-transform hover:scale-105 sm:px-6 sm:py-2.5 sm:text-sm"
                  : "whitespace-nowrap text-xs font-medium text-slate-700 transition-colors hover:text-emerald-600 dark:text-slate-200 sm:text-sm"
              }
            >
              Sign in
            </Link>

            <Link
              href="/signup"
              className={
                pathname === "/signup"
                  ? "whitespace-nowrap rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 px-5 py-2 text-xs font-semibold text-[#04100e] shadow-[0_0_25px_rgba(16,185,129,0.35)] transition-transform hover:scale-105 sm:px-6 sm:py-2.5 sm:text-sm"
                  : "whitespace-nowrap text-xs font-medium text-slate-700 transition-colors hover:text-emerald-600 dark:text-slate-200 sm:text-sm"
              }
            >
              Register
            </Link>
          </div>
        )}

        {user && (
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        )}

        {/* Mobile hamburger — navlinks only */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile dropdown — navlinks only */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => {
              const active = pathname === l.href;

              return (
                <Link
                  key={l.label}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;