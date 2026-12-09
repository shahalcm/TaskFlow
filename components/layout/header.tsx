"use client";

import {
  Bell,
  CheckCheck,
  HelpCircle,
  Keyboard,
  LogOut,
  Menu,
  PanelLeft,
  Search,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Avatar, Badge, Dropdown } from "@/components/ui";
import { ROLE_LABELS } from "@/constants";
import {
  useLogout,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@/hooks";
import { formatRelativeTime } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  setGlobalSearchQuery,
  setMobileSidebarOpen,
  toggleSidebar,
} from "@/store/slices/ui.slice";
import { Breadcrumbs } from "./breadcrumbs";

export function Header() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const globalSearchQuery = useAppSelector(
    (state) => state.ui.globalSearchQuery
  );
  const [searchValue, setSearchValue] = useState(globalSearchQuery);

  const { data: notifications = [] } = useNotifications(false, isAuthenticated);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const logout = useLogout();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    dispatch(setGlobalSearchQuery(q));
    router.push(q ? `/tasks?search=${encodeURIComponent(q)}` : "/tasks");
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface/95 backdrop-blur-md px-4 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile Drawer Toggle */}
        <button
          type="button"
          onClick={() => dispatch(setMobileSidebarOpen(true))}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-lg p-2 text-secondary-text hover:bg-surface-subtle hover:text-main-text transition-colors cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Desktop Sidebar Toggle */}
        <button
          type="button"
          onClick={() => dispatch(toggleSidebar())}
          aria-label="Toggle sidebar"
          className="hidden lg:inline-flex rounded-lg p-2 text-secondary-text hover:bg-surface-subtle hover:text-main-text transition-colors cursor-pointer"
        >
          <PanelLeft className="h-[18px] w-[18px]" />
        </button>

        <Breadcrumbs />
      </div>

      {/* Global Search */}
      <form
        onSubmit={handleSearchSubmit}
        className="hidden md:flex flex-1 max-w-md mx-4"
      >
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-text" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value);
              dispatch(setGlobalSearchQuery(e.target.value));
            }}
            placeholder="Search tasks, projects, or keywords..."
            className="h-9 w-full rounded-xl border border-border bg-surface-subtle/60 pl-9 pr-3 text-sm text-main-text placeholder:text-secondary-text/75 transition-all focus:bg-surface focus:outline-none focus:ring-3 focus:ring-primary/15 focus:border-primary"
          />
        </div>
      </form>

      {/* Right Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Help Dropdown */}
        <Dropdown
          align="right"
          menuClassName="w-72 p-3"
          trigger={
            <button
              type="button"
              aria-label="Help & Workspace Guide"
              className="rounded-lg p-2 text-secondary-text hover:bg-surface-subtle hover:text-main-text transition-colors cursor-pointer"
            >
              <HelpCircle className="h-[18px] w-[18px]" />
            </button>
          }
        >
          {(close) => (
            <div className="space-y-3">
              <div className="border-b border-border pb-2">
                <p className="text-xs font-semibold text-main-text">
                  TaskFlow Help Center
                </p>
                <p className="text-[11px] text-secondary-text mt-0.5">
                  Quick workspace actions and access info
                </p>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-secondary-text">
                  <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                  <span>
                    Role:{" "}
                    <strong className="text-main-text">
                      {user?.role ? ROLE_LABELS[user.role] : "Team Member"}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-secondary-text">
                  <Keyboard className="h-4 w-4 text-primary shrink-0" />
                  <span>Drag & drop tasks across Kanban columns to update status.</span>
                </div>
              </div>
              <div className="pt-1 border-t border-border flex items-center justify-between">
                <Link
                  href="/settings"
                  onClick={close}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Workspace Settings
                </Link>
                <Link
                  href="/notifications"
                  onClick={close}
                  className="text-xs font-medium text-secondary-text hover:text-main-text"
                >
                  Notifications
                </Link>
              </div>
            </div>
          )}
        </Dropdown>

        {/* Notifications Dropdown */}
        <Dropdown
          align="right"
          menuClassName="w-80 sm:w-96 p-0 overflow-hidden"
          trigger={
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-lg p-2 text-secondary-text hover:bg-surface-subtle hover:text-main-text transition-colors cursor-pointer"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white ring-2 ring-surface">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
          }
        >
          {(close) => (
            <div>
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-main-text">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <Badge variant="primary" size="sm">
                      {unreadCount} new
                    </Badge>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllRead.mutate()}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-border">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <p className="text-xs font-medium text-main-text">
                      No notifications yet
                    </p>
                    <p className="mt-1 text-[11px] text-secondary-text">
                      Updates on tasks, comments, and projects will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.slice(0, 5).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (!item.isRead) markRead.mutate(item.id);
                        close();
                        if (item.actionUrl) router.push(item.actionUrl);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-surface-subtle/70 transition-colors cursor-pointer flex items-start gap-3 ${
                        !item.isRead ? "bg-primary-soft/35" : ""
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                          item.isRead ? "bg-transparent" : "bg-primary"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-main-text truncate">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-secondary-text line-clamp-2">
                          {item.message}
                        </p>
                        <p className="mt-1 text-[10px] text-secondary-text/80">
                          {formatRelativeTime(item.createdAt)}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className="border-t border-border bg-surface-subtle/40 px-4 py-2.5 text-center">
                <Link
                  href="/notifications"
                  onClick={close}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  View all notifications
                </Link>
              </div>
            </div>
          )}
        </Dropdown>

        {/* User Menu Dropdown */}
        <Dropdown
          align="right"
          menuClassName="w-60 p-1.5"
          trigger={
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-xl p-1 pr-2 hover:bg-surface-subtle transition-colors cursor-pointer"
            >
              <Avatar name={user?.fullName} src={user?.avatarUrl} size="sm" />
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-xs font-semibold text-main-text max-w-[120px] truncate">
                  {user?.fullName ?? "User"}
                </p>
                <p className="text-[10px] text-secondary-text max-w-[120px] truncate">
                  {user?.role ? ROLE_LABELS[user.role] : "Workspace"}
                </p>
              </div>
            </button>
          }
        >
          {(close) => (
            <div>
              <div className="border-b border-border px-3 py-2.5 mb-1">
                <p className="text-xs font-semibold text-main-text truncate">
                  {user?.fullName ?? "Signed-in User"}
                </p>
                <p className="text-[11px] text-secondary-text truncate">
                  {user?.email ?? ""}
                </p>
              </div>
              <Link
                href="/profile"
                onClick={close}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-main-text hover:bg-surface-subtle transition-colors"
              >
                <User className="h-4 w-4 text-secondary-text" />
                My Profile
              </Link>
              <Link
                href="/settings"
                onClick={close}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-main-text hover:bg-surface-subtle transition-colors"
              >
                <Settings className="h-4 w-4 text-secondary-text" />
                Settings
              </Link>
              <div className="my-1 border-t border-border" />
              <button
                type="button"
                onClick={() => {
                  close();
                  logout.mutate();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-danger hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </Dropdown>
      </div>
    </header>
  );
}
