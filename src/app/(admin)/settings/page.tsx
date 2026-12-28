"use client";

import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { useAppData } from "@/context/AppDataContext";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useState } from "react";

export default function SettingsPage() {
  const { resetData, members, tasks } = useAppData();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <>
      <Header
        title="Settings"
        subtitle="Application preferences and data management"
      />

      <div className="space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-semibold text-slate-900">Application Info</h3>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-slate-500">Version</dt>
              <dd className="font-medium text-slate-900">1.0.0</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">Data Storage</dt>
              <dd className="font-medium text-slate-900">
                Local (Browser localStorage)
              </dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">Team Members</dt>
              <dd className="font-medium text-slate-900">{members.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">Total Tasks</dt>
              <dd className="font-medium text-slate-900">{tasks.length}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-semibold text-slate-900">Future Integrations</h3>
          <p className="mt-2 text-sm text-slate-500">
            This application is structured for easy backend integration. The
            following can be added later:
          </p>
          <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-slate-600">
            <li>Real authentication (JWT / OAuth)</li>
            <li>Database persistence (PostgreSQL, MongoDB)</li>
            <li>REST or GraphQL API layer</li>
            <li>Role-based access control</li>
            <li>Real-time notifications</li>
          </ul>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h3 className="font-semibold text-red-900">Danger Zone</h3>
          <p className="mt-2 text-sm text-red-700">
            Reset all data to the default mock dataset. This cannot be undone.
          </p>
          <Button
            variant="danger"
            className="mt-4"
            onClick={() => setConfirmReset(true)}
          >
            Reset to Default Data
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetData();
          setConfirmReset(false);
        }}
        title="Reset Data"
        message="This will replace all team members and tasks with the default mock data. Are you sure?"
        confirmLabel="Reset"
      />
    </>
  );
}
