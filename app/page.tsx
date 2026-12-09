"use client";

import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FolderKanban,
  Layers,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAppSelector } from "@/store/hooks";

const CAPABILITIES = [
  {
    icon: FolderKanban,
    title: "Multi-view Task Execution",
    description:
      "Switch smoothly between List, Table, and drag-and-drop Kanban boards.",
  },
  {
    icon: BarChart3,
    title: "Live Delivery Analytics",
    description:
      "Monitor completion trends, task distribution, and team velocity at a glance.",
  },
  {
    icon: Users,
    title: "Structured Collaboration",
    description:
      "Assign owners, track project timelines, and discuss work via threaded comments.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Access",
    description:
      "Built for Admins, Project Managers, and Team Members with JWT integration.",
  },
];

export default function HomePage() {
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
    <div className="min-h-screen bg-background text-main-text flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm shadow-primary/25">
              <Layers className="h-5 w-5" />
            </div>
            <span className="text-base font-bold tracking-tight">TaskFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-secondary-text hover:text-main-text transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover transition-colors shadow-xs"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1 text-xs font-semibold text-primary shadow-2xs">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Modern Project &amp; Task Collaboration Platform
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-main-text leading-[1.12]">
              Orchestrate projects, tasks, and team velocity in one workspace.
            </h1>
            <p className="mx-auto max-w-2xl text-base sm:text-lg text-secondary-text leading-relaxed">
              TaskFlow connects project roadmaps, drag-and-drop Kanban boards,
              personal task queues, calendars, and activity streams into a
              clean, API-ready SaaS frontend.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/login"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover transition-colors shadow-sm shadow-primary/25"
              >
                Sign in to Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-xl border border-border bg-surface px-6 text-sm font-semibold text-main-text hover:bg-surface-subtle transition-colors"
              >
                Create Team Account
              </Link>
            </div>
          </div>

          {/* Capability Grid */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="rounded-2xl border border-border bg-surface p-6 shadow-2xs transition-all hover:shadow-md hover:border-primary/30"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-sm font-semibold text-main-text">
                    {cap.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-secondary-text leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface py-6 text-center text-xs text-secondary-text">
        TaskFlow Workspace &bull; Ready for Node.js + Express + MongoDB integration
      </footer>
    </div>
  );
}
