"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  CalendarDays,
  LayoutDashboard,
  Users,
  type LucideIcon,
} from "lucide-react";
import { authClient } from "../lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

type Role = "seeker" | "recruiter" | "admin";

type MenuItem = {
  name: string;
  url: string;
  icon: LucideIcon;
};

const menuItemsByRole: Record<Role, MenuItem[]> = {
  seeker: [
    { name: "Your Bookings", url: "/dashboard/bookings", icon: CalendarDays },
  ],
  recruiter: [{ name: "My Jobs", url: "/dashboard/jobs", icon: Briefcase }],
  admin: [{ name: "Manage Users", url: "/dashboard/users", icon: Users }],
};

const roleLabels: Record<Role, string> = {
  seeker: "Seeker",
  recruiter: "Recruiter",
  admin: "Admin",
};

export function DashboardSidebar() {
  const { data: session } = authClient.useSession();
  const pathname = usePathname();

  // `role` is not part of the better-auth user type yet, so read it defensively
  // and fall back to "seeker" whenever it is missing or unknown.
  const rawRole: unknown = (session?.user as unknown as { role?: unknown } | undefined)
    ?.role;
  const role: Role =
    typeof rawRole === "string" && rawRole in menuItemsByRole
      ? (rawRole as Role)
      : "seeker";
  const menuItems = menuItemsByRole[role];

  const displayName =
    session?.user?.name?.trim() || session?.user?.email?.trim() || "Account";
  const avatarImage = session?.user?.image?.trim();
  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Home"
              isActive={pathname === "/"}
              render={<Link href="/" />}
            >
              <div className="grid aspect-square size-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 text-sm font-black text-[#04100e]">
                S
              </div>
              <span className="grid flex-1 text-left leading-tight">
                <span className="truncate font-semibold">StudioSpace</span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                  Dashboard
                </span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Overview</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Overview"
                  isActive={pathname === "/dashboard"}
                  render={<Link href="/dashboard" />}
                >
                  <LayoutDashboard />
                  <span>Overview</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>{roleLabels[role]}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const Icon = item.icon;

                return (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton
                      tooltip={item.name}
                      isActive={pathname === item.url}
                      render={<Link href={item.url} />}
                    >
                      <Icon />
                      <span>{item.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="flex items-center gap-2 overflow-hidden px-2 py-1">
          <Avatar className="size-8 shrink-0">
            {avatarImage && (
              <AvatarImage
                className="data-[loading]:invisible data-[error]:invisible"
                keepMounted
                referrerPolicy="no-referrer"
                src={avatarImage}
                alt={displayName}
              />
            )}
            <AvatarFallback>{avatarInitial}</AvatarFallback>
          </Avatar>

          <div className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-semibold">{displayName}</span>
            <span className="truncate text-xs text-sidebar-foreground/70">
              {roleLabels[role]}
            </span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
