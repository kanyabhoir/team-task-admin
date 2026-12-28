"use client";

import { Pencil, Trash2 } from "lucide-react";
import {
  Badge,
  formatPriorityLabel,
  formatStatusLabel,
} from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Task } from "@/types";
import { formatDate } from "@/utils/date";

interface TaskTableProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  showMember?: boolean;
  memberNames?: Record<string, string>;
}

export function TaskTable({
  tasks,
  onEdit,
  onDelete,
  showMember,
  memberNames = {},
}: TaskTableProps) {
  if (tasks.length === 0) {
    return null;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              {showMember && (
                <th className="px-4 py-3 font-semibold text-slate-700">Member</th>
              )}
              <th className="px-4 py-3 font-semibold text-slate-700">Task</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Date</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Priority</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Status</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Estimated</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Actual</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <tr key={task.id} className="hover:bg-slate-50/80">
                {showMember && (
                  <td className="px-4 py-3 text-slate-700">
                    {memberNames[task.memberId] ?? "—"}
                  </td>
                )}
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{task.title}</p>
                  {task.description && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                      {task.description}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {formatDate(task.date)}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={task.priority}>
                    {formatPriorityLabel(task.priority)}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={task.status}>
                    {formatStatusLabel(task.status)}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {task.estimatedHours ?? "—"}h
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {task.actualHours ?? "—"}h
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(task)}
                      aria-label="Edit task"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(task)}
                      aria-label="Delete task"
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
