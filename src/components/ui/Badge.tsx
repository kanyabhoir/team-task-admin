"use client";

import { cn } from "@/lib/utils";
import type { SprintStatus, TaskPriority, TaskStatus } from "@/types";

type BadgeVariant =
  | TaskStatus
  | TaskPriority
  | SprintStatus
  | "active"
  | "inactive"
  | "idle"
  | "working"
  | "done"
  | "default";

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const styles: Record<BadgeVariant, string> = {
  pending: "bg-amber-100 text-amber-800 ring-amber-200",
  "in-progress": "bg-blue-100 text-blue-800 ring-blue-200",
  completed: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  low: "bg-slate-100 text-slate-700 ring-slate-200",
  medium: "bg-orange-100 text-orange-800 ring-orange-200",
  high: "bg-red-100 text-red-800 ring-red-200",
  active: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  inactive: "bg-slate-100 text-slate-600 ring-slate-200",
  idle: "bg-slate-100 text-slate-600 ring-slate-200",
  working: "bg-blue-100 text-blue-800 ring-blue-200",
  done: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  upcoming: "bg-violet-100 text-violet-800 ring-violet-200",
  default: "bg-indigo-100 text-indigo-800 ring-indigo-200",
};

export function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        styles[variant] ?? styles.default,
        className
      )}
    >
      {children}
    </span>
  );
}

export function formatStatusLabel(status: TaskStatus): string {
  return status
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function formatPriorityLabel(priority: TaskPriority): string {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}
