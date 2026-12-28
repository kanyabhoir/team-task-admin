"use client";

import Link from "next/link";
import { ArrowRight, CalendarRange } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { Sprint, SprintStats } from "@/types";
import { formatDate } from "@/utils/date";
import { cn } from "@/lib/utils";

interface CurrentSprintPanelProps {
  sprint: Sprint | null;
  stats: SprintStats | null;
}

const statusLabels = {
  upcoming: "Upcoming",
  active: "Active",
  completed: "Completed",
} as const;

export function CurrentSprintPanel({ sprint, stats }: CurrentSprintPanelProps) {
  if (!sprint || !stats) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Current Sprint</h2>
        <p className="mt-4 text-sm text-slate-500">
          No active or upcoming sprint found.
        </p>
        <Link
          href="/sprints"
          className="mt-4 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          View Sprints
        </Link>
      </section>
    );
  }

  const progress = stats.completionPercentage;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <CalendarRange className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              Current Sprint
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {sprint.status === "active"
              ? "Active two-week cycle"
              : "Next scheduled sprint"}
          </p>
        </div>
        <Badge variant={sprint.status}>{statusLabels[sprint.status]}</Badge>
      </div>

      <div className="mb-5">
        <h3 className="text-xl font-bold text-slate-900">{sprint.name}</h3>
        <p className="mt-1 text-sm text-slate-600">
          {formatDate(sprint.startDate, "dd MMM yyyy")} –{" "}
          {formatDate(sprint.endDate, "dd MMM yyyy")}
        </p>
      </div>

      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">
            Progress: {progress}%
          </span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              progress >= 75
                ? "bg-emerald-500"
                : progress >= 40
                  ? "bg-indigo-500"
                  : "bg-amber-500"
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg bg-slate-50 px-3 py-2">
          <p className="text-xs text-slate-500">Total Tasks</p>
          <p className="text-lg font-semibold text-slate-900">
            {stats.totalTasks}
          </p>
        </div>
        <div className="rounded-lg bg-emerald-50 px-3 py-2">
          <p className="text-xs text-emerald-700">Completed</p>
          <p className="text-lg font-semibold text-emerald-700">
            {stats.completedTasks}
          </p>
        </div>
        <div className="rounded-lg bg-sky-50 px-3 py-2">
          <p className="text-xs text-sky-700">In Progress</p>
          <p className="text-lg font-semibold text-sky-700">
            {stats.inProgressTasks}
          </p>
        </div>
        <div className="rounded-lg bg-amber-50 px-3 py-2">
          <p className="text-xs text-amber-700">Pending</p>
          <p className="text-lg font-semibold text-amber-700">
            {stats.pendingTasks}
          </p>
        </div>
      </div>

      <Link
        href="/sprints"
        className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        View all sprints
        <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
