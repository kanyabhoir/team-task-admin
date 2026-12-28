"use client";

import { useMemo, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SprintDashboardCard } from "@/components/sprints/SprintDashboardCard";
import { SprintFormModal } from "@/components/sprints/SprintFormModal";
import { useAppData } from "@/context/AppDataContext";
import type { Sprint } from "@/types";
import { computeSprintStats, getActiveSprint, sortSprints } from "@/utils/sprint";

export default function SprintsPage() {
  const {
    sprints,
    tasks,
    loading,
    addSprint,
    updateSprint,
    deleteSprint,
  } = useAppData();

  const [formOpen, setFormOpen] = useState(false);
  const [editSprint, setEditSprint] = useState<Sprint | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Sprint | null>(null);

  const sortedSprints = useMemo(() => sortSprints(sprints), [sprints]);
  const activeSprint = useMemo(() => getActiveSprint(sprints), [sprints]);

  const sprintCards = useMemo(
    () =>
      sortedSprints.map((sprint) => ({
        sprint,
        stats: computeSprintStats(tasks, sprint),
      })),
    [sortedSprints, tasks]
  );

  if (loading) {
    return <LoadingSpinner label="Loading sprints..." />;
  }

  return (
    <>
      <Header
        title="Sprints"
        subtitle="Two-week work cycles with automatic sprint progression"
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Sprint
          </Button>
        }
      />

      <div className="space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
          <div className="flex flex-wrap items-start gap-3">
            <RefreshCw className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <div>
              <p className="font-medium text-indigo-900">
                Automatic sprint management
              </p>
              <p className="mt-1 text-sm text-indigo-800/80">
                Each sprint runs for exactly 14 days. The active sprint is
                determined by today&apos;s date. When a sprint ends, the next
                two-week period is created automatically with no duplicates.
                {activeSprint && (
                  <>
                    {" "}
                    Current active sprint:{" "}
                    <span className="font-semibold">{activeSprint.name}</span>.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {sprintCards.length === 0 ? (
          <EmptyState
            title="No sprints yet"
            description="Create a sprint or let the system generate the first two-week cycle"
            actionLabel="Create Sprint"
            onAction={() => setFormOpen(true)}
          />
        ) : (
          <div className="space-y-6">
            {sprintCards.map(({ sprint, stats }) => (
              <SprintDashboardCard
                key={sprint.id}
                sprint={sprint}
                stats={stats}
                onEdit={setEditSprint}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}
      </div>

      <SprintFormModal
        open={formOpen}
        sprint={null}
        sprints={sprints}
        onClose={() => setFormOpen(false)}
        onSubmit={(data) => addSprint(data) !== null}
      />

      <SprintFormModal
        open={!!editSprint}
        sprint={editSprint}
        sprints={sprints}
        onClose={() => setEditSprint(null)}
        onSubmit={() => false}
        onUpdate={(id, data) => updateSprint(id, data)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteSprint(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        title="Delete Sprint"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This does not delete associated tasks.`}
        confirmLabel="Delete"
      />
    </>
  );
}
