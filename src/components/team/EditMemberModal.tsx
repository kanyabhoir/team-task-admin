"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import type { MemberFormData, TeamMember } from "@/types";

interface EditMemberModalProps {
  open: boolean;
  member: TeamMember | null;
  onClose: () => void;
  onSubmit: (id: string, data: MemberFormData) => void;
}

export function EditMemberModal({
  open,
  member,
  onClose,
  onSubmit,
}: EditMemberModalProps) {
  const [form, setForm] = useState<MemberFormData>({
    name: "",
    role: "",
    image: "",
    email: "",
    phone: "",
    joiningDate: "",
    status: "active",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (member) {
      setForm({
        name: member.name,
        role: member.role,
        image: member.image ?? "",
        email: member.email ?? "",
        phone: member.phone ?? "",
        joiningDate: member.joiningDate,
        status: member.status,
      });
    }
  }, [member]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.role.trim()) newErrors.role = "Role is required";
    if (!form.email?.trim()) newErrors.email = "Email is required";
    if (!form.joiningDate) newErrors.joiningDate = "Joining date is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!member || !validate()) return;
    onSubmit(member.id, {
      ...form,
      phone: form.phone || undefined,
      image: form.image || undefined,
    });
    setErrors({});
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Edit Team Member" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={errors.name}
            required
          />
          <Input
            label="Role / Designation"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            error={errors.role}
            required
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={errors.email}
            required
          />
          <Input
            label="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Profile Image URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
          />
          <Input
            label="Joining Date"
            type="date"
            value={form.joiningDate}
            onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
            error={errors.joiningDate}
            required
          />
          <Select
            label="Status"
            value={form.status}
            onChange={(e) =>
              setForm({
                ...form,
                status: e.target.value as "active" | "inactive",
              })
            }
            options={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
          />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save Changes</Button>
        </div>
      </form>
    </Modal>
  );
}
