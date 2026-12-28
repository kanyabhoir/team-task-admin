"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { Sprint, SprintFormData } from "@/types";
import {
  buildSprintName,
  computeSprintEndDate,
  computeSprintStatus,
  getNextSprintNumber,
  SPRINT_DURATION_DAYS,
  validateSprintForm,
} from "@/utils/sprint";
import { formatDate } from "@/utils/date";

interface SprintFormModalProps {
  open: boolean;
  sprint: Sprint | null;
  sprints: Sprint[];
  onClose: () => void;
  onSubmit: (data: SprintFormData) => boolean | void;
  onUpdate?: (id: string, data: SprintFormData) => boolean | void;
}

const emptyForm = (sprints: Sprint[]): SprintFormData => ({
  name: buildSprintName(getNextSprintNumber(sprints)),
  startDate: "",
  endDate: "",
  status: "upcoming",
});

export function SprintFormModal({
  open,
  sprint,
  sprints,
  onClose,
  onSubmit,
  onUpdate,
}: SprintFormModalProps) {
  const isEdit = !!sprint;
  const [form, setForm] = useState<SprintFormData>(emptyForm(sprints));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sprint) {
      setForm({
        name: sprint.name,
        startDate: sprint.startDate,
        endDate: sprint.endDate,
        status: sprint.status,
      });
    } else if (open) {
      setForm(emptyForm(sprints));
    }
    setError(null);
  }, [sprint, open, sprints]);

  const handleStartDateChange = (startDate: string) => {
    const endDate = startDate ? computeSprintEndDate(startDate) : "";
    setForm({
      ...form,
      startDate,
      endDate,
      status: startDate
        ? computeSprintStatus(startDate, endDate)
        : "upcoming",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateSprintForm(form, sprints, sprint?.id);
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload: SprintFormData = {
      ...form,
      endDate: computeSprintEndDate(form.startDate),
      status: computeSprintStatus(
        form.startDate,
        computeSprintEndDate(form.startDate)
      ),
    };

    const success = isEdit
      ? onUpdate?.(sprint!.id, payload)
      : onSubmit(payload);
    if (success === false) return;
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Sprint" : "Create Sprint"}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Sprint Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <Input
          label="Start Date"
          type="date"
          value={form.startDate}
          onChange={(e) => handleStartDateChange(e.target.value)}
          required
        />
        <Input
          label="End Date"
          type="date"
          value={form.endDate}
          readOnly
          className="bg-slate-50"
        />
        <p className="text-xs text-slate-500">
          Sprint duration is fixed at {SPRINT_DURATION_DAYS} days. End date is
          calculated automatically
          {form.startDate && (
            <>
              {" "}
              ({formatDate(form.startDate, "dd MMM yyyy")} –{" "}
              {formatDate(form.endDate, "dd MMM yyyy")})
            </>
          )}
          .
        </p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{isEdit ? "Save Changes" : "Create Sprint"}</Button>
        </div>
      </form>
    </Modal>
  );
}
