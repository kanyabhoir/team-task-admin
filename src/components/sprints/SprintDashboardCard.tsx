"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Sprint, SprintStats } from "@/types";
import { formatDate } from "@/utils/date";
import { cn } from "@/lib/utils";

interface SprintDashboardCardProps {
  sprint: Sprint;
  stats: SprintStats;
  onEdit: (sprint: Sprint) => void;
  onDelete: (sprint: Sprint) => void;
}

const statusLabels = {
  upcoming: "Upcoming",
  active: "Active",
  completed: "Completed",
} as const;

function StatItem({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: "success" | "warning" | "danger" | "info";
}) {
  const colors = {
    success: "text-emerald-600",
    warning: "text-amber-600",
    danger: "text-red-600",
    info: "text-blue-600",
  };

  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2">
      <p className="text-xs text-slate-500">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-lg font-semibold text-slate-900",
          highlight && colors[highlight]
        )}
      >
        {value}
      </p>
    </div>
  );
}

export function SprintDashboardCard({
  sprint,
  stats,
  onEdit,
  onDelete,
}: SprintDashboardCardProps) {
  const isActive = sprint.status === "active";

  return (
    <article
      className={cn(
        "rounded-xl border bg-white p-6 shadow-sm transition-shadow",
        isActive
          ? "border-indigo-300 ring-2 ring-indigo-100"
          : "border-slate-200"
      )}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold text-slate-900">
              {sprint.name}
            </h3>
            <Badge variant={sprint.status}>{statusLabels[sprint.status]}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {formatDate(sprint.startDate, "dd MMM yyyy")} –{" "}
            {formatDate(sprint.endDate, "dd MMM yyyy")}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-400">
            ID: {sprint.id}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onEdit(sprint)}>
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
          <Button variant="outline" size="sm" onClick={() => onDelete(sprint)}>
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        <StatItem label="Tasks" value={stats.totalTasks} />
        <StatItem
          label="Completed"
          value={stats.completedTasks}
          highlight="success"
        />
        <StatItem
          label="In Progress"
          value={stats.inProgressTasks}
          highlight="info"
        />
        <StatItem
          label="Pending"
          value={stats.pendingTasks}
          highlight="warning"
        />
        <StatItem
          label="Overdue"
          value={stats.overdueTasks}
          highlight="danger"
        />
        <StatItem label="Est. Hours" value={`${stats.estimatedHours}h`} />
        <StatItem label="Actual Hours" value={`${stats.actualHours}h`} />
        <StatItem
          label="Progress"
          value={`${stats.completionPercentage}%`}
          highlight="success"
        />
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">Completion</span>
          <span className="text-slate-500">{stats.completionPercentage}%</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              stats.completionPercentage >= 75
                ? "bg-emerald-500"
                : stats.completionPercentage >= 40
                  ? "bg-indigo-500"
                  : "bg-amber-500"
            )}
            style={{ width: `${stats.completionPercentage}%` }}
          />
        </div>
      </div>
    </article>
  );
}
