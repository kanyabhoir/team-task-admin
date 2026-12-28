import * as XLSX from "xlsx";
import type { ExportOptions, Task, TeamMember } from "@/types";
import { formatDate } from "@/utils/date";

interface ExportRow {
  "Team Member Name": string;
  Role: string;
  "Task Title": string;
  "Task Description": string;
  "Task Date": string;
  Priority: string;
  Status: string;
  "Estimated Hours": number | string;
  "Actual Hours": number | string;
  Notes: string;
}

function taskToRow(task: Task, member?: TeamMember): ExportRow {
  return {
    "Team Member Name": member?.name ?? "Unknown",
    Role: member?.role ?? "",
    "Task Title": task.title,
    "Task Description": task.description ?? "",
    "Task Date": formatDate(task.date),
    Priority: task.priority.charAt(0).toUpperCase() + task.priority.slice(1),
    Status: task.status
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" "),
    "Estimated Hours": task.estimatedHours ?? "",
    "Actual Hours": task.actualHours ?? "",
    Notes: task.notes ?? "",
  };
}

export function exportTasksToExcel(
  tasks: Task[],
  members: TeamMember[],
  options: ExportOptions,
  filename?: string
): void {
  const memberMap = new Map(members.map((m) => [m.id, m]));
  const rows = tasks.map((t) => taskToRow(t, memberMap.get(t.memberId)));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Tasks");

  const scopeLabel =
    options.scope === "today"
      ? "today"
      : options.scope === "member"
        ? "member"
        : options.scope === "date-range"
          ? `${options.dateFrom}_to_${options.dateTo}`
          : "all";

  const file =
    filename ?? `team-tasks-${scopeLabel}-${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, file);
}
