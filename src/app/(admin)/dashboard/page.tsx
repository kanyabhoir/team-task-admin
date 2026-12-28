"use client";

import { useMemo, useState } from "react";
import { UserPlus } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { CurrentSprintPanel } from "@/components/dashboard/CurrentSprintPanel";
import { TeamWorkloadPanel } from "@/components/dashboard/TeamWorkloadPanel";
import { RecentTasksPanel } from "@/components/dashboard/RecentTasksPanel";
import { TeamMemberCard } from "@/components/dashboard/TeamMemberCard";
import { AddMemberModal } from "@/components/team/AddMemberModal";
import { EditMemberModal } from "@/components/team/EditMemberModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Button } from "@/components/ui/Button";
import { useAppData } from "@/context/AppDataContext";
import {
  computeDashboardStats,
  computeMemberTaskStats,
  computeTeamWorkload,
  getRecentTasks,
} from "@/utils/stats";
import { computeSprintStats, getCurrentSprint } from "@/utils/sprint";
import type { TeamMember } from "@/types";

export default function DashboardPage() {
  const {
    members,
    tasks,
    sprints,
    loading,
    addMember,
    updateMember,
    deleteMember,
    toggleMemberStatus,
  } = useAppData();

  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editMember, setEditMember] = useState<TeamMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null);

  const stats = useMemo(
    () => computeDashboardStats(members, tasks),
    [members, tasks]
  );

  const currentSprint = useMemo(
    () => getCurrentSprint(sprints),
    [sprints]
  );

  const currentSprintStats = useMemo(
    () => (currentSprint ? computeSprintStats(tasks, currentSprint) : null),
    [currentSprint, tasks]
  );

  const workload = useMemo(
    () => computeTeamWorkload(members, tasks),
    [members, tasks]
  );

  const recentTasks = useMemo(() => getRecentTasks(tasks, 5), [tasks]);

  const filteredMembers = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q)
    );
  }, [members, search]);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  return (
    <>
      <Header
        title="Dashboard"
        subtitle="Overview of your team's daily work and sprint progress"
        showSearch
        searchValue={search}
        onSearchChange={setSearch}
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Add Team Member
          </Button>
        }
      />

      <div className="space-y-8 p-4 sm:p-6 lg:p-8">
        <DashboardStats stats={stats} />

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <CurrentSprintPanel
            sprint={currentSprint ?? null}
            stats={currentSprintStats}
          />
          <TeamWorkloadPanel workload={workload} />
        </div>

        <RecentTasksPanel tasks={recentTasks} members={members} />

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Team Members
            </h2>
            <p className="text-sm text-slate-500">
              {filteredMembers.length} member
              {filteredMembers.length !== 1 ? "s" : ""}
            </p>
          </div>

          {filteredMembers.length === 0 ? (
            <EmptyState
              title="No team members found"
              description={
                search
                  ? "Try a different search term"
                  : "Add your first team member to get started"
              }
              actionLabel={!search ? "Add Team Member" : undefined}
              onAction={!search ? () => setAddOpen(true) : undefined}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredMembers.map((member) => (
                <TeamMemberCard
                  key={member.id}
                  member={member}
                  stats={computeMemberTaskStats(member.id, tasks)}
                  onEdit={setEditMember}
                  onDelete={setDeleteTarget}
                  onToggleStatus={(m) => toggleMemberStatus(m.id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <AddMemberModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={addMember}
      />

      <EditMemberModal
        open={!!editMember}
        member={editMember}
        onClose={() => setEditMember(null)}
        onSubmit={updateMember}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMember(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        title="Delete Team Member"
        message={`Are you sure you want to delete ${deleteTarget?.name}? All their tasks will also be removed.`}
        confirmLabel="Delete"
      />
    </>
  );
}
