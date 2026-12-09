"use client";

import { CheckCircle2, Layers, ShieldCheck, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { BrandLogo } from "@/components/layout";
import { useAppSelector } from "@/store/hooks";

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: "Real-time sprint clarity",
    description:
      "Track every deliverable from backlog to completion across list, table, and Kanban workflows.",
  },
  {
    icon: CheckCircle2,
    title: "Focused personal execution",
    description:
      "See upcoming deadlines, priority shifts, and team discussions in one unified workspace.",
  },
  {
    icon: ShieldCheck,
    title: "Role-aware collaboration",
    description:
      "Structured permissions for Admins, Project Managers, and Team Members ready for JWT enforcement.",
  },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAppSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isInitialized, router]);

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex flex-col justify-between bg-[#172033] text-white p-12 relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-28 -right-28 h-96 w-96 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #635BFF, transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, #0EA5E9, transparent 70%)" }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/30">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight">TaskFlow</span>
            <p className="text-xs text-slate-400">Team Operations Platform</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-8">
          <div className="space-y-3">
            <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-200 border border-white/10">
              Built for high-velocity product teams
            </span>
            <h1 className="text-3xl font-bold tracking-tight leading-tight">
              Plan clearly. Ship faster. Keep every teammate aligned.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              TaskFlow brings project timelines, task boards, team workload, and
              threaded collaboration together in one modern SaaS workspace.
            </p>
          </div>

          <div className="space-y-5">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-indigo-300 border border-white/10">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-300/90 mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          TaskFlow SaaS Workspace &bull; JWT-ready frontend architecture
        </p>
      </div>

      {/* Right Auth Form Container */}
      <div className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandLogo href="/" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
