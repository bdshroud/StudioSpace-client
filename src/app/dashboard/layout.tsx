import type { ReactNode } from "react";
import SessionGuard from "../components/SessionGuard";
import Navbar from "../components/Navbar";
import { DashboardSidebar } from "../components/DashboardSidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <SessionGuard>
      <SidebarProvider>
        <DashboardSidebar />
        <SidebarInset>
          <Navbar />

          {/* Toolbar sits right below the sticky Navbar (h-[68px]) */}
          <div className="sticky top-[68px] z-40 flex h-12 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90 md:px-6">
            <SidebarTrigger />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Dashboard
            </span>
          </div>

          <div className="flex-1 px-4 py-6 md:px-6 lg:px-8">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </SessionGuard>
  );
}
