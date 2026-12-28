"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  Badge,
  formatPriorityLabel,
  formatStatusLabel,
} from "@/components/ui/Badge";
import type { Task, TeamMember } from "@/types";
import { formatDate, formatDateLabel } from "@/utils/date";

interface RecentTasksPanelProps {
  tasks: Task[];
  members: TeamMember[];
}

export function RecentTasksPanel({ tasks, members }: RecentTasksPanelProps) {
  const memberNames = Object.fromEntries(members.map((m) => [m.id, m.name]));

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Recent Tasks</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Recently created or updated tasks
          </p>
        </div>
        <Link
          href="/tasks"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {tasks.length === 0 ? (
        <p className="px-6 py-8 text-sm text-slate-500">No tasks yet.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-slate-900">
                  {task.title}
                </p>
                <p className="mt-0.5 text-sm text-slate-500">
                  {memberNames[task.memberId] ?? "Unknown"} ·{" "}
                  {formatDateLabel(task.date)} ({formatDate(task.date)})
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={task.status}>
                  {formatStatusLabel(task.status)}
                </Badge>
                <Badge variant={task.priority}>
                  {formatPriorityLabel(task.priority)}
                </Badge>
                {task.estimatedHours != null && (
                  <span className="text-xs text-slate-500">
                    {task.estimatedHours}h est.
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
