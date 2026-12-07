"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { authClient } from "../lib/auth-client";

type SessionGuardProps = {
  children?: ReactNode;
};

export default function SessionGuard({ children }: SessionGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session) {
      const nextParam =
        pathname && pathname.startsWith("/")
          ? `?next=${encodeURIComponent(pathname)}`
          : "";
      router.replace(`/signin${nextParam}`);
    }
  }, [session, isPending, router, pathname]);

  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-slate-600 dark:bg-slate-950 dark:text-slate-300">
        <div className="flex items-center gap-3 text-sm font-medium">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          Checking session...
        </div>
      </div>
    );
  }

  return children ?? null;
}
