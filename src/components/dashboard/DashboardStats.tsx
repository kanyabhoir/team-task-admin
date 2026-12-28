"use client";

import {
  Users,
  UserCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  ListTodo,
} from "lucide-react";
import type { DashboardStats as DashboardStatsType } from "@/types";

interface DashboardStatsProps {
  stats: DashboardStatsType;
}

const statCards = [
  {
    key: "totalMembers" as const,
    label: "Total Team Members",
    icon: Users,
    iconBg: "bg-indigo-100 text-indigo-600",
  },
  {
    key: "activeMembers" as const,
    label: "Active Members",
    icon: UserCheck,
    iconBg: "bg-emerald-100 text-emerald-600",
  },
  {
    key: "tasksToday" as const,
    label: "Tasks Today",
    icon: CalendarDays,
    iconBg: "bg-blue-100 text-blue-600",
  },
  {
    key: "completedTasks" as const,
    label: "Completed Tasks",
    icon: CheckCircle2,
    iconBg: "bg-emerald-100 text-emerald-600",
  },
  {
    key: "inProgressTasks" as const,
    label: "In Progress Tasks",
    icon: Loader2,
    iconBg: "bg-sky-100 text-sky-600",
  },
  {
    key: "pendingTasks" as const,
    label: "Pending Tasks",
    icon: Clock,
    iconBg: "bg-amber-100 text-amber-600",
  },
];

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-slate-900">
        Team Statistics
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {statCards.map(({ key, label, icon: Icon, iconBg }) => (
          <div
            key={key}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                  {stats[key]}
                </p>
              </div>
              <div className={`rounded-xl p-2.5 ${iconBg}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DashboardStatsPlaceholder() {
  return (
    <div className="flex items-center gap-2 text-slate-400">
      <ListTodo className="h-4 w-4" />
      <span className="text-sm">Loading statistics...</span>
    </div>
  );
}
