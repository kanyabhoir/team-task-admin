"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import type { Task, TeamMember } from "@/types";

interface ReportChartsProps {
  members: TeamMember[];
  tasks: Task[];
}

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

export function ReportCharts({ members, tasks }: ReportChartsProps) {
  const memberStats = members
    .filter((m) => m.status === "active")
    .map((member) => {
      const memberTasks = tasks.filter((t) => t.memberId === member.id);
      const completed = memberTasks.filter((t) => t.status === "completed").length;
      const pending = memberTasks.filter(
        (t) => t.status === "pending" || t.status === "in-progress"
      ).length;
      const estimated = memberTasks.reduce(
        (sum, t) => sum + (t.estimatedHours ?? 0),
        0
      );
      const actual = memberTasks.reduce(
        (sum, t) => sum + (t.actualHours ?? 0),
        0
      );
      return {
        name: member.name.split(" ")[0],
        completed,
        pending,
        estimated,
        actual,
      };
    });

  const statusData = [
    {
      name: "Completed",
      value: tasks.filter((t) => t.status === "completed").length,
    },
    {
      name: "In Progress",
      value: tasks.filter((t) => t.status === "in-progress").length,
    },
    {
      name: "Pending",
      value: tasks.filter((t) => t.status === "pending").length,
    },
  ].filter((d) => d.value > 0);

  const totalEstimated = tasks.reduce(
    (sum, t) => sum + (t.estimatedHours ?? 0),
    0
  );
  const totalActual = tasks.reduce((sum, t) => sum + (t.actualHours ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Tasks</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{tasks.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Completed</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {tasks.filter((t) => t.status === "completed").length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Estimated Hours</p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">{totalEstimated}h</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Actual Hours</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">{totalActual}h</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-semibold text-slate-900">
            Tasks Completed vs Pending by Member
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={memberStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending" fill="#f59e0b" name="Pending" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-semibold text-slate-900">Task Status Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {statusData.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="mb-4 font-semibold text-slate-900">
            Estimated vs Actual Hours by Member
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={memberStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="estimated" fill="#6366f1" name="Estimated (h)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actual" fill="#06b6d4" name="Actual (h)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
