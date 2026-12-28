"use client";

import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { ReportCharts } from "@/components/reports/ReportCharts";
import { TaskFiltersBar, filterTasks } from "@/components/tasks/TaskFilters";
import { ExportExcelButton } from "@/components/tasks/ExportExcelButton";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useAppData } from "@/context/AppDataContext";
import { getTodayString } from "@/utils/date";
import type { TaskFilters } from "@/types";
import { format, subDays } from "date-fns";

export default function ReportsPage() {
  const { members, tasks, loading, getTasksForExport } = useAppData();

  const weekAgo = format(subDays(new Date(), 7), "yyyy-MM-dd");

  const [filters, setFilters] = useState<TaskFilters>({
    search: "",
    memberId: "",
    date: "",
    dateFrom: weekAgo,
    dateTo: getTodayString(),
    status: "all",
    priority: "all",
  });

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters, members, { useDateRange: true }),
    [tasks, filters, members]
  );

  if (loading) {
    return <LoadingSpinner label="Loading reports..." />;
  }

  return (
    <>
      <Header
        title="Reports"
        subtitle="Team performance and task analytics"
        actions={
          <ExportExcelButton members={members} getTasks={getTasksForExport} />
        }
      />

      <div className="space-y-6 p-4 sm:p-6 lg:p-8">
        <TaskFiltersBar
          filters={filters}
          members={members}
          onChange={setFilters}
          showDateRange
        />

        <ReportCharts members={members} tasks={filteredTasks} />

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="font-semibold text-slate-900">
              Daily Task Summary
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-5 py-3 font-semibold text-slate-700">
                    Member
                  </th>
                  <th className="px-5 py-3 font-semibold text-slate-700">
                    Completed
                  </th>
                  <th className="px-5 py-3 font-semibold text-slate-700">
                    Pending
                  </th>
                  <th className="px-5 py-3 font-semibold text-slate-700">
                    Est. Hours
                  </th>
                  <th className="px-5 py-3 font-semibold text-slate-700">
                    Actual Hours
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members
                  .filter((m) => m.status === "active")
                  .map((member) => {
                    const memberTasks = filteredTasks.filter(
                      (t) => t.memberId === member.id
                    );
                    const completed = memberTasks.filter(
                      (t) => t.status === "completed"
                    ).length;
                    const pending = memberTasks.filter(
                      (t) =>
                        t.status === "pending" || t.status === "in-progress"
                    ).length;
                    const estimated = memberTasks.reduce(
                      (s, t) => s + (t.estimatedHours ?? 0),
                      0
                    );
                    const actual = memberTasks.reduce(
                      (s, t) => s + (t.actualHours ?? 0),
                      0
                    );
                    return (
                      <tr key={member.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-medium text-slate-900">
                          {member.name}
                        </td>
                        <td className="px-5 py-3 text-emerald-600">
                          {completed}
                        </td>
                        <td className="px-5 py-3 text-amber-600">{pending}</td>
                        <td className="px-5 py-3 text-slate-600">
                          {estimated}h
                        </td>
                        <td className="px-5 py-3 text-slate-600">{actual}h</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
