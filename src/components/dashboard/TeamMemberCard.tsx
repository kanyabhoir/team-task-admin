"use client";

import Link from "next/link";
import { MoreVertical, Pencil, Trash2, UserX, UserCheck } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { TeamMember } from "@/types";
import type { MemberTaskStats } from "@/types";
import { getMemberCurrentStatus } from "@/utils/stats";
import { cn } from "@/lib/utils";

interface TeamMemberCardProps {
  member: TeamMember;
  stats: MemberTaskStats;
  onEdit: (member: TeamMember) => void;
  onDelete: (member: TeamMember) => void;
  onToggleStatus: (member: TeamMember) => void;
}

export function TeamMemberCard({
  member,
  stats,
  onEdit,
  onDelete,
  onToggleStatus,
}: TeamMemberCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const currentStatus = getMemberCurrentStatus(stats);

  return (
    <div className="group relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md">
      <div className="absolute right-3 top-3">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-1.5 text-slate-400 opacity-0 transition-opacity hover:bg-slate-100 group-hover:opacity-100"
          aria-label="Member actions"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute right-0 z-20 mt-1 w-44 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
              <button
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  onEdit(member);
                  setMenuOpen(false);
                }}
              >
                <Pencil className="h-4 w-4" /> Edit
              </button>
              <button
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  onToggleStatus(member);
                  setMenuOpen(false);
                }}
              >
                {member.status === "active" ? (
                  <>
                    <UserX className="h-4 w-4" /> Deactivate
                  </>
                ) : (
                  <>
                    <UserCheck className="h-4 w-4" /> Activate
                  </>
                )}
              </button>
              <button
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                onClick={() => {
                  onDelete(member);
                  setMenuOpen(false);
                }}
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          </>
        )}
      </div>

      <Link href={`/team/${member.id}`} className="block">
        <div className="flex items-start gap-4">
          <Avatar name={member.name} image={member.image} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate font-semibold text-slate-900">
                {member.name}
              </h3>
              <Badge variant={member.status}>
                {member.status === "active" ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-slate-500">{member.role}</p>
            <div className="mt-2">
              <Badge variant={currentStatus}>
                {currentStatus === "idle"
                  ? "No tasks today"
                  : currentStatus === "working"
                    ? "In progress"
                    : "All done"}
              </Badge>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3">
          <div className="text-center">
            <p className="text-lg font-bold text-slate-900">{stats.todayTotal}</p>
            <p className="text-xs text-slate-500">Today&apos;s Tasks</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-emerald-600">{stats.completed}</p>
            <p className="text-xs text-slate-500">Completed</p>
          </div>
          <div className="text-center">
            <p className={cn(
              "text-lg font-bold",
              stats.pending + stats.inProgress > 0 ? "text-amber-600" : "text-slate-400"
            )}>
              {stats.pending + stats.inProgress}
            </p>
            <p className="text-xs text-slate-500">Pending</p>
          </div>
        </div>

        <Button variant="outline" className="mt-4 w-full" size="sm">
          View Tasks
        </Button>
      </Link>
    </div>
  );
}
