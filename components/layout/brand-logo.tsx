import { Layers } from "lucide-react";
import Link from "next/link";
import { APP_NAME } from "@/constants";
import { cn } from "@/lib/utils";

export function BrandLogo({
  collapsed = false,
  href = "/dashboard",
  className,
}: {
  collapsed?: boolean;
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 focus:outline-none group",
        className
      )}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm shadow-primary/25 transition-transform duration-150 group-hover:scale-[1.03]">
        <Layers className="h-5 w-5" />
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span className="text-[15px] font-bold tracking-tight text-main-text">
            {APP_NAME}
          </span>
          <span className="text-[10px] font-medium text-secondary-text tracking-wide mt-0.5">
            WORKSPACE
          </span>
        </div>
      )}
    </Link>
  );
}
