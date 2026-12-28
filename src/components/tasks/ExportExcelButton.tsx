"use client";

import { useState } from "react";
import { Download, ChevronDown } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { exportTasksToExcel } from "@/utils/export-excel";
import type { ExportOptions, ExportScope, Task, TeamMember } from "@/types";
import { getTodayString } from "@/utils/date";

interface ExportExcelButtonProps {
  members: TeamMember[];
  getTasks: (options: ExportOptions) => Task[];
  memberId?: string;
}

export function ExportExcelButton({
  members,
  getTasks,
  memberId,
}: ExportExcelButtonProps) {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scope, setScope] = useState<ExportScope>(
    memberId ? "member" : "today"
  );
  const [dateFrom, setDateFrom] = useState(getTodayString());
  const [dateTo, setDateTo] = useState(getTodayString());
  const [selectedMember, setSelectedMember] = useState(memberId ?? "");

  const handleExport = (exportScope?: ExportScope) => {
    const finalScope = exportScope ?? scope;
    const options: ExportOptions = { scope: finalScope };

    if (finalScope === "date-range") {
      options.dateFrom = dateFrom;
      options.dateTo = dateTo;
    }
    if (finalScope === "member") {
      options.memberId = selectedMember || memberId;
    }

    const tasks = getTasks(options);
    exportTasksToExcel(tasks, members, options);
    setOpen(false);
    setMenuOpen(false);
  };

  return (
    <div className="relative">
      <div className="flex">
        <Button
          variant="outline"
          onClick={() => handleExport("today")}
          className="rounded-r-none"
        >
          <Download className="h-4 w-4" />
          Export Today
        </Button>
        <Button
          variant="outline"
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-l-none border-l-0 px-2"
          aria-label="More export options"
        >
          <ChevronDown className="h-4 w-4" />
        </Button>
      </div>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
          <div className="absolute right-0 z-20 mt-1 w-52 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
            <button
              className="w-full px-4 py-2 text-left text-sm hover:bg-slate-50"
              onClick={() => {
                setScope("date-range");
                setOpen(true);
                setMenuOpen(false);
              }}
            >
              Export Date Range
            </button>
            {!memberId && (
              <button
                className="w-full px-4 py-2 text-left text-sm hover:bg-slate-50"
                onClick={() => {
                  setScope("member");
                  setOpen(true);
                  setMenuOpen(false);
                }}
              >
                Export Specific Member
              </button>
            )}
            <button
              className="w-full px-4 py-2 text-left text-sm hover:bg-slate-50"
              onClick={() => handleExport("all")}
            >
              Export Entire Team
            </button>
          </div>
        </>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Export to Excel"
        size="md"
      >
        <div className="space-y-4">
          {scope === "date-range" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="From"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
              <Input
                label="To"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          )}
          {scope === "member" && (
            <Select
              label="Team Member"
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
              options={[
                { value: "", label: "Select member" },
                ...members.map((m) => ({ value: m.id, label: m.name })),
              ]}
            />
          )}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => handleExport()}
              disabled={scope === "member" && !selectedMember && !memberId}
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
