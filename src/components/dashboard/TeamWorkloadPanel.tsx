"use client";

import type { MemberWorkload } from "@/types";
import { cn } from "@/lib/utils";

interface TeamWorkloadPanelProps {
  workload: MemberWorkload[];
}

function getBarColor(percentage: number): string {
  if (percentage >= 100) return "bg-red-500";
  if (percentage >= 80) return "bg-amber-500";
  return "bg-indigo-500";
}

export function TeamWorkloadPanel({ workload }: TeamWorkloadPanelProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">Team Workload</h2>
        <p className="mt-1 text-sm text-slate-500">
          Daily estimated hours vs 9h capacity per member
        </p>
      </div>

      {workload.length === 0 ? (
        <p className="text-sm text-slate-500">No active team members.</p>
      ) : (
        <div className="space-y-5">
          {workload.map((item) => (
            <div key={item.memberId}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="font-medium text-slate-900">{item.memberName}</p>
                <p
                  className={cn(
                    "text-sm font-semibold tabular-nums",
                    item.percentage >= 100
                      ? "text-red-600"
                      : item.percentage >= 80
                        ? "text-amber-600"
                        : "text-slate-600"
                  )}
                >
                  {item.usedHours} / {item.maxHours} hours
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      getBarColor(item.percentage)
                    )}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <span className="w-10 text-right text-sm font-medium tabular-nums text-slate-600">
                  {item.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
