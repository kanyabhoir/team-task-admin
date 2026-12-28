"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, Mail, Calendar, Phone } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DatePicker } from "@/components/tasks/TaskFilters";
import { TaskTable } from "@/components/tasks/TaskTable";
import { AddTaskModal } from "@/components/tasks/AddTaskModal";
import { EditTaskModal } from "@/components/tasks/EditTaskModal";
import { ExportExcelButton } from "@/components/tasks/ExportExcelButton";
import { useAppData } from "@/context/AppDataContext";
import { formatDate, formatDateLabel, getTodayString } from "@/utils/date";
import type { Task } from "@/types";

export default function MemberDetailPage() {
  const params = useParams();
  const router = useRouter();
  const memberId = params.memberId as string;

  const {
    members,
    tasks,
    loading,
    addTask,
    updateTask,
    deleteTask,
    getTasksForExport,
  } = useAppData();

  const member = members.find((m) => m.id === memberId);

  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [dateMode, setDateMode] = useState<"single" | "range">("single");
  const [dateFrom, setDateFrom] = useState(getTodayString());
  const [dateTo, setDateTo] = useState(getTodayString());
  const [addOpen, setAddOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const memberTasks = useMemo(() => {
    let filtered = tasks.filter((t) => t.memberId === memberId);
    if (dateMode === "single") {
      filtered = filtered.filter((t) => t.date === selectedDate);
    } else {
      filtered = filtered.filter(
        (t) => t.date >= dateFrom && t.date <= dateTo
      );
    }
    return filtered.sort((a, b) => b.date.localeCompare(a.date));
  }, [tasks, memberId, selectedDate, dateMode, dateFrom, dateTo]);

  if (loading) {
    return <LoadingSpinner label="Loading member..." />;
  }

  if (!member) {
    return (
      <div className="p-8">
        <EmptyState
          title="Member not found"
          description="This team member does not exist"
          actionLabel="Back to Dashboard"
          onAction={() => router.push("/dashboard")}
        />
      </div>
    );
  }

  const dateLabel =
    dateMode === "single"
      ? formatDateLabel(selectedDate)
      : `${formatDate(dateFrom)} – ${formatDate(dateTo)}`;

  return (
    <>
      <Header
        title={member.name}
        subtitle={member.role}
        actions={
          <div className="flex flex-wrap gap-2">
            <ExportExcelButton
              members={members}
              getTasks={getTasksForExport}
              memberId={memberId}
            />
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Task
            </Button>
          </div>
        }
      />

      <div className="space-y-6 p-4 sm:p-6 lg:p-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/dashboard")}
          className="mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <Avatar name={member.name} image={member.image} size="xl" />
            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold text-slate-900">
                  {member.name}
                </h2>
                <Badge variant={member.status}>
                  {member.status === "active" ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="text-slate-600">{member.role}</p>
              <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                {member.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-4 w-4" />
                    {member.email}
                  </span>
                )}
                {member.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-4 w-4" />
                    {member.phone}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  Joined {formatDate(member.joiningDate)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-semibold text-slate-900">Tasks — {dateLabel}</h3>
            <div className="flex gap-2">
              <Button
                variant={dateMode === "single" ? "primary" : "outline"}
                size="sm"
                onClick={() => setDateMode("single")}
              >
                Single Date
              </Button>
              <Button
                variant={dateMode === "range" ? "primary" : "outline"}
                size="sm"
                onClick={() => setDateMode("range")}
              >
                Date Range
              </Button>
            </div>
          </div>
          {dateMode === "single" ? (
            <DatePicker
              mode="single"
              date={selectedDate}
              onDateChange={setSelectedDate}
            />
          ) : (
            <DatePicker
              mode="range"
              dateFrom={dateFrom}
              dateTo={dateTo}
              onRangeChange={(from, to) => {
                setDateFrom(from);
                setDateTo(to);
              }}
            />
          )}
        </div>

        {memberTasks.length === 0 ? (
          <EmptyState
            title="No tasks for this period"
            description="Add a task to start tracking work"
            actionLabel="Add Task"
            onAction={() => setAddOpen(true)}
          />
        ) : (
          <TaskTable
            tasks={memberTasks}
            onEdit={setEditTask}
            onDelete={setDeleteTarget}
          />
        )}
      </div>

      <AddTaskModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={(data) => addTask(data) !== null}
        memberId={memberId}
        memberName={member.name}
        tasks={tasks}
        defaultDate={dateMode === "single" ? selectedDate : getTodayString()}
      />

      <EditTaskModal
        open={!!editTask}
        task={editTask}
        tasks={tasks}
        onClose={() => setEditTask(null)}
        onSubmit={(id, data) => updateTask(id, data)}
        memberName={member.name}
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
