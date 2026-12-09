import { ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-sm space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/60 text-danger">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-danger">
            403 &bull; Access Restricted
          </p>
          <h1 className="text-2xl font-bold text-main-text">
            Permission required
          </h1>
          <p className="text-sm text-secondary-text leading-relaxed">
            Your current account role does not have permission to view or modify
            this resource. Contact a workspace Administrator if you believe this
            is an error.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/dashboard"
            className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Overview
          </Link>
          <Link
            href="/login"
            className="inline-flex h-10 w-full sm:w-auto items-center justify-center rounded-xl border border-border bg-surface px-5 text-sm font-medium text-main-text hover:bg-surface-subtle transition-colors"
          >
            Switch Account
          </Link>
        </div>
      </div>
    </div>
  );
}
