import type {
  ExportOptions,
  MemberFormData,
  Sprint,
  SprintFormData,
  Task,
  TaskFormData,
  TeamMember,
} from "@/types";
import { generateId } from "@/lib/utils";
import { mockMembers, mockSprints, mockTasks } from "@/services/mock-data";
import { checkDailyCapacity, CapacityExceededError } from "@/utils/capacity";
import { getTodayString, isDateInRange } from "@/utils/date";
import {
  computeSprintEndDate,
  computeSprintStatus,
  ensureSprintContinuity,
  syncSprintStatus,
  validateSprintForm,
} from "@/utils/sprint";

export { CapacityExceededError };

const STORAGE_KEY = "team-task-admin-data";

interface AppData {
  members: TeamMember[];
  tasks: Task[];
  sprints: Sprint[];
}

function normalizeAppData(data: Partial<AppData>): AppData {
  return {
    members: data.members ?? mockMembers,
    tasks: data.tasks ?? mockTasks,
    sprints: data.sprints ?? mockSprints,
  };
}

function loadData(): AppData {
  if (typeof window === "undefined") {
    return normalizeAppData({});
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return normalizeAppData(JSON.parse(stored) as Partial<AppData>);
    }
  } catch {
    // fall through to mock data
  }
  return normalizeAppData({});
}

function saveData(data: AppData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export class DataStore {
  private data: AppData;

  constructor() {
    this.data = loadData();
    this.syncSprints();
  }

  private syncSprints(): void {
    this.data.sprints = ensureSprintContinuity(this.data.sprints);
    saveData(this.data);
  }

  getMembers(): TeamMember[] {
    return [...this.data.members];
  }

  getMember(id: string): TeamMember | undefined {
    return this.data.members.find((m) => m.id === id);
  }

  addMember(form: MemberFormData): TeamMember {
    const member: TeamMember = { ...form, id: generateId() };
    this.data.members.push(member);
    saveData(this.data);
    return member;
  }

  updateMember(id: string, form: MemberFormData): TeamMember | undefined {
    const index = this.data.members.findIndex((m) => m.id === id);
    if (index === -1) return undefined;
    this.data.members[index] = { ...form, id };
    saveData(this.data);
    return this.data.members[index];
  }

  deleteMember(id: string): boolean {
    const index = this.data.members.findIndex((m) => m.id === id);
    if (index === -1) return false;
    this.data.members.splice(index, 1);
    this.data.tasks = this.data.tasks.filter((t) => t.memberId !== id);
    saveData(this.data);
    return true;
  }

  toggleMemberStatus(id: string): TeamMember | undefined {
    const member = this.getMember(id);
    if (!member) return undefined;
    member.status = member.status === "active" ? "inactive" : "active";
    saveData(this.data);
    return member;
  }

  getTasks(): Task[] {
    return [...this.data.tasks];
  }

  getTasksByMember(memberId: string): Task[] {
    return this.data.tasks.filter((t) => t.memberId === memberId);
  }

  getTask(id: string): Task | undefined {
    return this.data.tasks.find((t) => t.id === id);
  }

  addTask(form: TaskFormData): Task {
    const capacity = checkDailyCapacity(
      this.data.tasks,
      form.memberId,
      form.date,
      form.estimatedHours ?? 0
    );
    if (capacity.wouldExceed) {
      throw new CapacityExceededError(capacity);
    }

    const task: Task = {
      ...form,
      id: generateId(),
      updatedAt: new Date().toISOString(),
    };
    this.data.tasks.push(task);
    saveData(this.data);
    return task;
  }

  updateTask(id: string, form: TaskFormData): Task | undefined {
    const capacity = checkDailyCapacity(
      this.data.tasks,
      form.memberId,
      form.date,
      form.estimatedHours ?? 0,
      id
    );
    if (capacity.wouldExceed) {
      throw new CapacityExceededError(capacity);
    }

    const index = this.data.tasks.findIndex((t) => t.id === id);
    if (index === -1) return undefined;
    this.data.tasks[index] = {
      ...form,
      id,
      updatedAt: new Date().toISOString(),
    };
    saveData(this.data);
    return this.data.tasks[index];
  }

  deleteTask(id: string): boolean {
    const index = this.data.tasks.findIndex((t) => t.id === id);
    if (index === -1) return false;
    this.data.tasks.splice(index, 1);
    saveData(this.data);
    return true;
  }

  getSprints(): Sprint[] {
    this.syncSprints();
    return [...this.data.sprints];
  }

  getSprint(id: string): Sprint | undefined {
    return this.getSprints().find((sprint) => sprint.id === id);
  }

  addSprint(form: SprintFormData): Sprint {
    const error = validateSprintForm(form, this.data.sprints);
    if (error) {
      throw new Error(error);
    }

    const sprint: Sprint = {
      ...form,
      id: generateId(),
      endDate: computeSprintEndDate(form.startDate),
      status: computeSprintStatus(form.startDate, computeSprintEndDate(form.startDate)),
    };

    this.data.sprints.push(sprint);
    this.syncSprints();
    return this.getSprint(sprint.id)!;
  }

  updateSprint(id: string, form: SprintFormData): Sprint | undefined {
    const error = validateSprintForm(form, this.data.sprints, id);
    if (error) {
      throw new Error(error);
    }

    const index = this.data.sprints.findIndex((sprint) => sprint.id === id);
    if (index === -1) return undefined;

    const endDate = computeSprintEndDate(form.startDate);
    this.data.sprints[index] = syncSprintStatus({
      ...form,
      id,
      endDate,
    });
    this.syncSprints();
    return this.getSprint(id);
  }

  deleteSprint(id: string): boolean {
    const index = this.data.sprints.findIndex((sprint) => sprint.id === id);
    if (index === -1) return false;
    this.data.sprints.splice(index, 1);
    this.syncSprints();
    return true;
  }

  getTasksForExport(options: ExportOptions): Task[] {
    let tasks = [...this.data.tasks];

    switch (options.scope) {
      case "today":
        tasks = tasks.filter((t) => t.date === getTodayString());
        break;
      case "date-range":
        tasks = tasks.filter((t) =>
          isDateInRange(t.date, options.dateFrom, options.dateTo)
        );
        break;
      case "member":
        if (options.memberId) {
          tasks = tasks.filter((t) => t.memberId === options.memberId);
        }
        break;
      case "all":
        break;
    }

    return tasks.sort(
      (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title)
    );
  }

  resetToMock(): void {
    this.data = normalizeAppData({});
    this.syncSprints();
  }
}
