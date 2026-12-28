"use client";

import { CheckCircle2, Circle, Clock } from "lucide-react";
import type { Task, TeamMember } from "@/types";
import { cn } from "@/lib/utils";

interface TeamTasksOverviewProps {
  members: TeamMember[];
  tasks: Task[];
  dateLabel: string;
}

export function TeamTasksOverview({
  members,
  tasks,
  dateLabel,
}: TeamTasksOverviewProps) {
  const activeMembers = members.filter((m) => m.status === "active");

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-slate-900">{dateLabel}</h2>
      {activeMembers.map((member) => {
        const memberTasks = tasks.filter((t) => t.memberId === member.id);
        if (memberTasks.length === 0) return null;

        return (
          <div
            key={member.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h3 className="font-semibold text-slate-900">{member.name}</h3>
            <p className="text-sm text-slate-500">{member.role}</p>
            <ul className="mt-4 space-y-2">
              {memberTasks.map((task) => (
                <li key={task.id} className="flex items-center gap-3">
                  {task.status === "completed" ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                  ) : task.status === "in-progress" ? (
                    <Clock className="h-5 w-5 shrink-0 text-blue-500" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-amber-400" />
                  )}
                  <span
                    className={cn(
                      "text-sm",
                      task.status === "completed"
                        ? "text-slate-500 line-through"
                        : "text-slate-800"
                    )}
                  >
                    {task.title}
                  </span>
                  <span
                    className={cn(
                      "ml-auto rounded-full px-2 py-0.5 text-xs font-medium",
                      task.priority === "high"
                        ? "bg-red-100 text-red-700"
                        : task.priority === "medium"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-slate-100 text-slate-600"
                    )}
                  >
                    {task.priority}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
