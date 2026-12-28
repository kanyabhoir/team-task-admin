"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { VoiceTextarea } from "@/components/ui/VoiceTextarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { DailyCapacityHint } from "@/components/tasks/DailyCapacityHint";
import type { Task, TaskFormData, TaskPriority, TaskStatus } from "@/types";
import { checkDailyCapacity, formatCapacityError } from "@/utils/capacity";

interface EditTaskModalProps {
  open: boolean;
  task: Task | null;
  tasks: Task[];
  onClose: () => void;
  onSubmit: (id: string, data: TaskFormData) => boolean | void;
  memberName?: string;
}

export function EditTaskModal({
  open,
  task,
  tasks,
  onClose,
  onSubmit,
  memberName,
}: EditTaskModalProps) {
  const [form, setForm] = useState<TaskFormData>({
    memberId: "",
    title: "",
    description: "",
    date: "",
    priority: "medium",
    status: "pending",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (task) {
      setForm({
        memberId: task.memberId,
        title: task.title,
        description: task.description ?? "",
        date: task.date,
        priority: task.priority,
        status: task.status,
        estimatedHours: task.estimatedHours,
        actualHours: task.actualHours,
        notes: task.notes ?? "",
      });
      setErrors({});
    }
  }, [task]);

  const capacity = useMemo(
    () =>
      checkDailyCapacity(
        tasks,
        form.memberId,
        form.date,
        form.estimatedHours ?? 0,
        task?.id
      ),
    [tasks, form.memberId, form.date, form.estimatedHours, task?.id]
  );

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.title.trim()) newErrors.title = "Title is required";
    if (capacity.wouldExceed) {
      newErrors.estimatedHours = formatCapacityError(capacity);
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !validate()) return;

    const success = onSubmit(task.id, {
      ...form,
      description: form.description || undefined,
      notes: form.notes || undefined,
      estimatedHours: form.estimatedHours
        ? Number(form.estimatedHours)
        : undefined,
      actualHours: form.actualHours ? Number(form.actualHours) : undefined,
    });
    if (success === false) return;
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Edit Task" size="lg">
      {memberName && (
        <p className="mb-4 text-sm text-slate-500">
          Member:{" "}
          <span className="font-medium text-slate-700">{memberName}</span>
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Task Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          error={errors.title}
          required
        />
        <VoiceTextarea
          label="Task Description"
          value={form.description ?? ""}
          onChange={(description) => setForm({ ...form, description })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Task Date"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
          <Select
            label="Priority"
            value={form.priority}
            onChange={(e) =>
              setForm({ ...form, priority: e.target.value as TaskPriority })
            }
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
          />
          <Select
            label="Status"
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as TaskStatus })
            }
            options={[
              { value: "pending", label: "Pending" },
              { value: "in-progress", label: "In Progress" },
              { value: "completed", label: "Completed" },
            ]}
          />
          <div className="space-y-1.5 sm:col-span-2">
            <Input
              label="Estimated Hours"
              type="number"
              min="0"
              max="9"
              step="0.5"
              value={form.estimatedHours ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  estimatedHours: e.target.value
                    ? Number(e.target.value)
                    : undefined,
                })
              }
              error={errors.estimatedHours}
            />
            <DailyCapacityHint capacity={capacity} />
          </div>
          <Input
            label="Actual Hours"
            type="number"
            min="0"
            step="0.5"
            value={form.actualHours ?? ""}
            onChange={(e) =>
              setForm({
                ...form,
                actualHours: e.target.value
                  ? Number(e.target.value)
                  : undefined,
              })
            }
          />
        </div>
        <Textarea
          label="Notes"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={capacity.wouldExceed}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
