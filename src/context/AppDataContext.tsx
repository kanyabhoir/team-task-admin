"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CapacityExceededError, DataStore } from "@/services/data-store";
import type {
  ExportOptions,
  MemberFormData,
  Sprint,
  SprintFormData,
  Task,
  TaskFormData,
  TeamMember,
} from "@/types";

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface AppDataContextValue {
  members: TeamMember[];
  tasks: Task[];
  sprints: Sprint[];
  loading: boolean;
  toasts: Toast[];
  addMember: (form: MemberFormData) => TeamMember;
  updateMember: (id: string, form: MemberFormData) => void;
  deleteMember: (id: string) => void;
  toggleMemberStatus: (id: string) => void;
  addTask: (form: TaskFormData) => Task | null;
  updateTask: (id: string, form: TaskFormData) => boolean;
  deleteTask: (id: string) => void;
  addSprint: (form: SprintFormData) => Sprint | null;
  updateSprint: (id: string, form: SprintFormData) => boolean;
  deleteSprint: (id: string) => boolean;
  getMember: (id: string) => TeamMember | undefined;
  getTasksForExport: (options: ExportOptions) => Task[];
  resetData: () => void;
  showToast: (message: string, type?: Toast["type"]) => void;
  dismissToast: (id: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => new DataStore());
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const refresh = useCallback(() => {
    setMembers(store.getMembers());
    setTasks(store.getTasks());
    setSprints(store.getSprints());
  }, [store]);

  useEffect(() => {
    refresh();
    setLoading(false);
  }, [refresh]);

  const showToast = useCallback(
    (message: string, type: Toast["type"] = "success") => {
      const id = `${Date.now()}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addMember = useCallback(
    (form: MemberFormData) => {
      const member = store.addMember(form);
      refresh();
      showToast(`${member.name} added successfully`);
      return member;
    },
    [store, refresh, showToast]
  );

  const updateMember = useCallback(
    (id: string, form: MemberFormData) => {
      store.updateMember(id, form);
      refresh();
      showToast("Member updated successfully");
    },
    [store, refresh, showToast]
  );

  const deleteMember = useCallback(
    (id: string) => {
      const member = store.getMember(id);
      store.deleteMember(id);
      refresh();
      showToast(`${member?.name ?? "Member"} removed`);
    },
    [store, refresh, showToast]
  );

  const toggleMemberStatus = useCallback(
    (id: string) => {
      const member = store.toggleMemberStatus(id);
      refresh();
      if (member) {
        showToast(
          `${member.name} is now ${member.status === "active" ? "active" : "inactive"}`
        );
      }
    },
    [store, refresh, showToast]
  );

  const addTask = useCallback(
    (form: TaskFormData) => {
      try {
        const task = store.addTask(form);
        refresh();
        showToast("Task added successfully");
        return task;
      } catch (error) {
        if (error instanceof CapacityExceededError) {
          showToast(error.message, "error");
          return null;
        }
        throw error;
      }
    },
    [store, refresh, showToast]
  );

  const updateTask = useCallback(
    (id: string, form: TaskFormData) => {
      try {
        store.updateTask(id, form);
        refresh();
        showToast("Task updated successfully");
        return true;
      } catch (error) {
        if (error instanceof CapacityExceededError) {
          showToast(error.message, "error");
          return false;
        }
        throw error;
      }
    },
    [store, refresh, showToast]
  );

  const deleteTask = useCallback(
    (id: string) => {
      store.deleteTask(id);
      refresh();
      showToast("Task deleted");
    },
    [store, refresh, showToast]
  );

  const addSprint = useCallback(
    (form: SprintFormData) => {
      try {
        const sprint = store.addSprint(form);
        refresh();
        showToast(`"${sprint.name}" created successfully`);
        return sprint;
      } catch (error) {
        showToast(
          error instanceof Error ? error.message : "Failed to create sprint",
          "error"
        );
        return null;
      }
    },
    [store, refresh, showToast]
  );

  const updateSprint = useCallback(
    (id: string, form: SprintFormData) => {
      try {
        store.updateSprint(id, form);
        refresh();
        showToast("Sprint updated successfully");
        return true;
      } catch (error) {
        showToast(
          error instanceof Error ? error.message : "Failed to update sprint",
          "error"
        );
        return false;
      }
    },
    [store, refresh, showToast]
  );

  const deleteSprint = useCallback(
    (id: string) => {
      const sprint = store.getSprint(id);
      const deleted = store.deleteSprint(id);
      if (deleted) {
        refresh();
        showToast(`${sprint?.name ?? "Sprint"} deleted`);
      }
      return deleted;
    },
    [store, refresh, showToast]
  );

  const getMember = useCallback(
    (id: string) => store.getMember(id),
    [store]
  );

  const getTasksForExport = useCallback(
    (options: ExportOptions) => store.getTasksForExport(options),
    [store]
  );

  const resetData = useCallback(() => {
    store.resetToMock();
    refresh();
    showToast("Data reset to defaults", "info");
  }, [store, refresh, showToast]);

  const value = useMemo(
    () => ({
      members,
      tasks,
      sprints,
      loading,
      toasts,
      addMember,
      updateMember,
      deleteMember,
      toggleMemberStatus,
      addTask,
      updateTask,
      deleteTask,
      addSprint,
      updateSprint,
      deleteSprint,
      getMember,
      getTasksForExport,
      resetData,
      showToast,
      dismissToast,
    }),
    [
      members,
      tasks,
      sprints,
      loading,
      toasts,
      addMember,
      updateMember,
      deleteMember,
      toggleMemberStatus,
      addTask,
      updateTask,
      deleteTask,
      addSprint,
      updateSprint,
      deleteSprint,
      getMember,
      getTasksForExport,
      resetData,
      showToast,
      dismissToast,
    ]
  );

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error("useAppData must be used within AppDataProvider");
  }
  return ctx;
}
