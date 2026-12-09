"use client";

import { useState } from "react";
import { cn, getInitials } from "@/lib/utils";

const AVATAR_TONES = [
  "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
];

function getToneIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % AVATAR_TONES.length;
}

export interface AvatarProps {
  name?: string | null;
  src?: string | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeClasses: Record<NonNullable<AvatarProps["size"]>, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-7 w-7 text-[11px]",
  md: "h-9 w-9 text-xs",
  lg: "h-11 w-11 text-sm",
  xl: "h-16 w-16 text-lg",
};

export function Avatar({ name, src, size = "md", className }: AvatarProps) {
  const [imgError, setImgError] = useState(false);
  const displayName = name || "User";
  const tone = AVATAR_TONES[getToneIndex(displayName)];

  if (src && !imgError) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={displayName}
        onError={() => setImgError(true)}
        className={cn(
          "rounded-full object-cover ring-2 ring-surface shrink-0",
          sizeClasses[size],
          className
        )}
      />
    );
  }

  return (
    <span
      title={displayName}
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold ring-2 ring-surface shrink-0 select-none",
        tone,
        sizeClasses[size],
        className
      )}
    >
      {getInitials(displayName)}
    </span>
  );
}

export function AvatarGroup({
  users,
  max = 4,
  size = "sm",
}: {
  users: Array<{ id: string; fullName: string; avatarUrl?: string | null }>;
  max?: number;
  size?: AvatarProps["size"];
}) {
  const visible = users.slice(0, max);
  const remaining = Math.max(0, users.length - max);

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((u) => (
        <Avatar
          key={u.id}
          name={u.fullName}
          src={u.avatarUrl}
          size={size}
        />
      ))}
      {remaining > 0 && (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-surface-subtle text-secondary-text font-semibold ring-2 ring-surface",
            sizeClasses[size ?? "sm"]
          )}
        >
          +{remaining}
        </span>
      )}
    </div>
  );
}
