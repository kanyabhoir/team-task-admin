"use client";

import { getTodayString, getYesterdayString } from "@/utils/date";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import type { TaskFilters, TeamMember } from "@/types";

interface DatePickerProps {
  mode: "single" | "range";
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  onDateChange?: (date: string) => void;
  onRangeChange?: (from: string, to: string) => void;
  showPresets?: boolean;
}

export function DatePicker({
  mode,
  date,
  dateFrom,
  dateTo,
  onDateChange,
  onRangeChange,
  showPresets = true,
}: DatePickerProps) {
  const today = getTodayString();
  const yesterday = getYesterdayString();

  if (mode === "single") {
    return (
      <div className="flex flex-wrap items-end gap-3">
        {showPresets && (
          <>
            <Button
              type="button"
              variant={date === today ? "primary" : "outline"}
              size="sm"
              onClick={() => onDateChange?.(today)}
            >
              Today
            </Button>
            <Button
              type="button"
              variant={date === yesterday ? "primary" : "outline"}
              size="sm"
              onClick={() => onDateChange?.(yesterday)}
            >
              Yesterday
            </Button>
          </>
        )}
        <Input
          label="Select Date"
          type="date"
          value={date ?? today}
          onChange={(e) => onDateChange?.(e.target.value)}
          className="w-auto"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <Input
        label="From"
        type="date"
        value={dateFrom ?? ""}
        onChange={(e) => onRangeChange?.(e.target.value, dateTo ?? today)}
      />
      <Input
        label="To"
        type="date"
        value={dateTo ?? ""}
        onChange={(e) => onRangeChange?.(dateFrom ?? today, e.target.value)}
      />
    </div>
  );
}

interface TaskFiltersBarProps {
  filters: TaskFilters;
  members: TeamMember[];
  onChange: (filters: TaskFilters) => void;
  showMemberFilter?: boolean;
  showDateRange?: boolean;
}

export function TaskFiltersBar({
  filters,
  members,
  onChange,
  showMemberFilter = true,
  showDateRange = false,
}: TaskFiltersBarProps) {
  const update = (partial: Partial<TaskFilters>) => {
    onChange({ ...filters, ...partial });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        <Input
          label="Search"
          placeholder="Task title, member, role..."
          value={filters.search}
          onChange={(e) => update({ search: e.target.value })}
        />
        {showMemberFilter && (
          <Select
            label="Member"
            value={filters.memberId}
            onChange={(e) => update({ memberId: e.target.value })}
            options={[
              { value: "", label: "All Members" },
              ...members.map((m) => ({ value: m.id, label: m.name })),
            ]}
          />
        )}
        {!showDateRange ? (
          <Input
            label="Date"
            type="date"
            value={filters.date}
            onChange={(e) => update({ date: e.target.value })}
          />
        ) : (
          <>
            <Input
              label="From"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => update({ dateFrom: e.target.value })}
            />
            <Input
              label="To"
              type="date"
              value={filters.dateTo}
              onChange={(e) => update({ dateTo: e.target.value })}
            />
          </>
        )}
        <Select
          label="Status"
          value={filters.status}
          onChange={(e) =>
            update({ status: e.target.value as TaskFilters["status"] })
          }
          options={[
            { value: "all", label: "All Statuses" },
            { value: "pending", label: "Pending" },
            { value: "in-progress", label: "In Progress" },
            { value: "completed", label: "Completed" },
          ]}
        />
        <Select
          label="Priority"
          value={filters.priority}
          onChange={(e) =>
            update({ priority: e.target.value as TaskFilters["priority"] })
          }
          options={[
            { value: "all", label: "All Priorities" },
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            { value: "high", label: "High" },
          ]}
        />
      </div>
    </div>
  );
}

export function filterTasks<T extends { title: string; memberId: string; date: string; status: string; priority: string }>(
  tasks: T[],
  filters: TaskFilters,
  members: TeamMember[],
  options?: { useDateRange?: boolean }
): T[] {
  const memberMap = new Map(members.map((m) => [m.id, m]));
  const search = filters.search.toLowerCase().trim();

  return tasks.filter((task) => {
    const member = memberMap.get(task.memberId);

    if (search) {
      const matchTitle = task.title.toLowerCase().includes(search);
      const matchMember = member?.name.toLowerCase().includes(search);
      const matchRole = member?.role.toLowerCase().includes(search);
      if (!matchTitle && !matchMember && !matchRole) return false;
    }

    if (filters.memberId && task.memberId !== filters.memberId) return false;

    if (options?.useDateRange) {
      if (filters.dateFrom && task.date < filters.dateFrom) return false;
      if (filters.dateTo && task.date > filters.dateTo) return false;
    } else if (filters.date && task.date !== filters.date) {
      return false;
    }

    if (filters.status !== "all" && task.status !== filters.status) return false;
    if (filters.priority !== "all" && task.priority !== filters.priority)
      return false;

    return true;
  });
}
