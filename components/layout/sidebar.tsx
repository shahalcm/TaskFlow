"use client";

import {
  Activity,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Settings,
  UserCircle,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, Badge, Tooltip } from "@/components/ui";
import { ROLE_LABELS } from "@/constants";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleSidebar } from "@/store/slices/ui.slice";
import { BrandLogo } from "./brand-logo";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const SIDEBAR_SECTIONS: NavSection[] = [
  {
    title: "WORKSPACE",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "My Tasks", href: "/my-tasks", icon: CheckSquare },
      { label: "Projects", href: "/projects", icon: FolderKanban },
      { label: "All Tasks", href: "/tasks", icon: ListTodo },
      { label: "Calendar", href: "/calendar", icon: CalendarDays },
    ],
  },
  {
    title: "WORK MANAGEMENT",
    items: [
      { label: "Team Members", href: "/team", icon: Users },
      { label: "Activity", href: "/activity", icon: Activity },
    ],
  },
  {
    title: "PERSONAL",
    items: [
      { label: "My Profile", href: "/profile", icon: UserCircle },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export function SidebarNavContent({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const user = useAppSelector((state) => state.auth.user);

  const isRouteActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {SIDEBAR_SECTIONS.map((section) => (
          <div key={section.title}>
            {!collapsed ? (
              <p className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-secondary-text/80 uppercase">
                {section.title}
              </p>
            ) : (
              <div className="mx-3 mb-2 border-t border-border/70" />
            )}
            <nav className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.href);

                const linkContent = (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                      collapsed ? "justify-center px-2.5" : "",
                      active
                        ? "bg-primary-soft text-primary font-semibold shadow-2xs"
                        : "text-secondary-text hover:bg-surface-subtle hover:text-main-text"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-[18px] w-[18px] shrink-0",
                        active ? "text-primary" : "text-secondary-text"
                      )}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );

                return (
                  <div key={item.href}>
                    <Tooltip
                      content={item.label}
                      side="right"
                      enabled={collapsed}
                      className="w-full"
                    >
                      {linkContent}
                    </Tooltip>
                  </div>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Bottom User Profile Summary */}
      <div className="border-t border-border p-3">
        <Tooltip
          content={user ? `${user.fullName} (${ROLE_LABELS[user.role]})` : "Profile"}
          side="right"
          enabled={collapsed}
          className="w-full"
        >
          <Link
            href="/profile"
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl p-2 hover:bg-surface-subtle transition-colors",
              collapsed ? "justify-center" : ""
            )}
          >
            <Avatar
              name={user?.fullName}
              src={user?.avatarUrl}
              size="sm"
            />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-main-text">
                  {user?.fullName ?? "Workspace User"}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Badge variant="primary" size="sm" className="text-[10px] px-1.5 py-0">
                    {user?.role ? ROLE_LABELS[user.role] : "Member"}
                  </Badge>
                </div>
              </div>
            )}
          </Link>
        </Tooltip>
      </div>
    </div>
  );
}

export function Sidebar() {
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);

  return (
    <aside
      className={cn(
        "hidden lg:flex fixed inset-y-0 left-0 z-30 flex-col border-r border-border bg-surface transition-all duration-200",
        collapsed ? "w-[74px]" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center border-b border-border px-4",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        <BrandLogo collapsed={collapsed} />
        {!collapsed && (
          <button
            type="button"
            onClick={() => dispatch(toggleSidebar())}
            aria-label="Collapse sidebar"
            className="rounded-lg p-1.5 text-secondary-text hover:bg-surface-subtle hover:text-main-text transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>
      {collapsed && (
        <button
          type="button"
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Expand sidebar"
          className="mx-auto mt-2 rounded-lg p-1.5 text-secondary-text hover:bg-surface-subtle hover:text-main-text transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
      <div className="flex-1 min-h-0">
        <SidebarNavContent collapsed={collapsed} />
      </div>
    </aside>
  );
}
