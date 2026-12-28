"use client";

import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { TaskFiltersBar, filterTasks } from "@/components/tasks/TaskFilters";
import { TaskTable } from "@/components/tasks/TaskTable";
import { TeamTasksOverview } from "@/components/tasks/TeamTasksOverview";
import { ExportExcelButton } from "@/components/tasks/ExportExcelButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EditTaskModal } from "@/components/tasks/EditTaskModal";
import { Button } from "@/components/ui/Button";
import { useAppData } from "@/context/AppDataContext";
import { formatDateLabel, getTodayString } from "@/utils/date";
import type { Task, TaskFilters } from "@/types";

export default function TasksPage() {
  const { members, tasks, loading, updateTask, deleteTask, getTasksForExport } =
    useAppData();

  const [filters, setFilters] = useState<TaskFilters>({
    search: "",
    memberId: "",
    date: getTodayString(),
    dateFrom: "",
    dateTo: "",
    status: "all",
    priority: "all",
  });

  const [viewMode, setViewMode] = useState<"overview" | "table">("overview");
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters, members),
    [tasks, filters, members]
  );

  const memberNames = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m.name])),
    [members]
  );

  if (loading) {
    return <LoadingSpinner label="Loading tasks..." />;
  }

  return (
    <>
      <Header
        title="Team Tasks"
        subtitle="View and manage the entire team's daily work"
        showSearch
        searchValue={filters.search}
        onSearchChange={(search) => setFilters({ ...filters, search })}
        actions={
          <div className="flex flex-wrap gap-2">
            <ExportExcelButton members={members} getTasks={getTasksForExport} />
            <Button
              variant={viewMode === "overview" ? "primary" : "outline"}
              size="sm"
              onClick={() => setViewMode("overview")}
            >
              Overview
            </Button>
            <Button
              variant={viewMode === "table" ? "primary" : "outline"}
              size="sm"
              onClick={() => setViewMode("table")}
            >
              Table
            </Button>
          </div>
        }
      />

      <div className="space-y-6 p-4 sm:p-6 lg:p-8">
        <TaskFiltersBar
          filters={filters}
          members={members}
          onChange={setFilters}
        />

        {filteredTasks.length === 0 ? (
          <EmptyState
            title="No tasks found"
            description="Try adjusting your filters or add tasks from a member's page"
          />
        ) : viewMode === "overview" ? (
          <TeamTasksOverview
            members={members}
            tasks={filteredTasks}
            dateLabel={`${formatDateLabel(filters.date)} — Team Tasks`}
          />
        ) : (
          <TaskTable
            tasks={filteredTasks}
            onEdit={setEditTask}
            onDelete={setDeleteTarget}
            showMember
            memberNames={memberNames}
          />
        )}
      </div>

      <EditTaskModal
        open={!!editTask}
        task={editTask}
        tasks={tasks}
        onClose={() => setEditTask(null)}
        onSubmit={(id, data) => updateTask(id, data)}
        memberName={
          editTask ? memberNames[editTask.memberId] : undefined
        }
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteTask(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
      />
    </>
  );
}
