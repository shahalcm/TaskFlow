"use client";

import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Overview",
  "my-tasks": "My Tasks",
  projects: "Projects",
  tasks: "All Tasks",
  calendar: "Calendar",
  team: "Team Members",
  activity: "Activity",
  notifications: "Notifications",
  profile: "My Profile",
  settings: "Settings",
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs">
      <Link
        href="/dashboard"
        className="inline-flex items-center text-secondary-text hover:text-main-text transition-colors"
      >
        <Home className="h-3.5 w-3.5" />
      </Link>
      {segments.map((segment, index) => {
        const href = `/${segments.slice(0, index + 1).join("/")}`;
        const isLast = index === segments.length - 1;
        const label =
          SEGMENT_LABELS[segment] ??
          (segment.length > 14 ? `${segment.slice(0, 8)}...` : segment);

        return (
          <Fragment key={href}>
            <ChevronRight className="h-3.5 w-3.5 text-secondary-text/60 shrink-0" />
            {isLast ? (
              <span className="font-semibold text-main-text capitalize truncate max-w-[160px]">
                {label}
              </span>
            ) : (
              <Link
                href={href}
                className="font-medium text-secondary-text hover:text-main-text transition-colors capitalize truncate max-w-[140px]"
              >
                {label}
              </Link>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
