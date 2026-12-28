import { addDays, parseISO } from "date-fns";
import type { Sprint, SprintStats, SprintStatus, Task } from "@/types";
import { generateId } from "@/lib/utils";
import { getTodayString, isDateInRange, isOverdue, toDateString } from "@/utils/date";

export const SPRINT_DURATION_DAYS = 14;
export const SPRINT_ANCHOR_START = "2026-08-24";

export function computeSprintEndDate(startDate: string): string {
  return toDateString(addDays(parseISO(startDate), SPRINT_DURATION_DAYS - 1));
}

export function computeSprintStatus(
  startDate: string,
  endDate: string,
  today = getTodayString()
): SprintStatus {
  if (today < startDate) return "upcoming";
  if (today > endDate) return "completed";
  return "active";
}

export function syncSprintStatus(
  sprint: Sprint,
  today = getTodayString()
): Sprint {
  return {
    ...sprint,
    status: computeSprintStatus(sprint.startDate, sprint.endDate, today),
  };
}

export function getTasksForSprint(tasks: Task[], sprint: Sprint): Task[] {
  return tasks.filter((task) =>
    isDateInRange(task.date, sprint.startDate, sprint.endDate)
  );
}

export function computeSprintStats(tasks: Task[], sprint: Sprint): SprintStats {
  const sprintTasks = getTasksForSprint(tasks, sprint);
  const completedTasks = sprintTasks.filter(
    (task) => task.status === "completed"
  ).length;
  const inProgressTasks = sprintTasks.filter(
    (task) => task.status === "in-progress"
  ).length;
  const pendingTasks = sprintTasks.filter(
    (task) => task.status === "pending"
  ).length;
  const overdueTasks = sprintTasks.filter((task) =>
    isOverdue(task.date, task.status)
  ).length;
  const estimatedHours = sprintTasks.reduce(
    (sum, task) => sum + (task.estimatedHours ?? 0),
    0
  );
  const actualHours = sprintTasks.reduce(
    (sum, task) => sum + (task.actualHours ?? 0),
    0
  );
  const completionPercentage =
    sprintTasks.length === 0
      ? 0
      : Math.round((completedTasks / sprintTasks.length) * 100);

  return {
    totalTasks: sprintTasks.length,
    completedTasks,
    inProgressTasks,
    pendingTasks,
    overdueTasks,
    estimatedHours,
    actualHours,
    completionPercentage,
  };
}

export function getNextSprintStartDate(lastEndDate: string): string {
  return toDateString(addDays(parseISO(lastEndDate), 1));
}

export function hasSprintWithStartDate(
  sprints: Sprint[],
  startDate: string
): boolean {
  return sprints.some((sprint) => sprint.startDate === startDate);
}

export function hasOverlappingSprint(
  sprints: Sprint[],
  startDate: string,
  endDate: string,
  excludeId?: string
): boolean {
  return sprints.some((sprint) => {
    if (excludeId && sprint.id === excludeId) return false;
    return startDate <= sprint.endDate && endDate >= sprint.startDate;
  });
}

export function buildSprintName(number: number): string {
  return `Sprint ${number}`;
}

export function getNextSprintNumber(sprints: Sprint[]): number {
  return sprints.length + 1;
}

export function sortSprints(sprints: Sprint[]): Sprint[] {
  return [...sprints].sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export function getActiveSprint(
  sprints: Sprint[],
  today = getTodayString()
): Sprint | undefined {
  return sortSprints(sprints).find(
    (sprint) =>
      today >= sprint.startDate && today <= sprint.endDate
  );
}

export function getCurrentSprint(
  sprints: Sprint[],
  today = getTodayString()
): Sprint | undefined {
  const active = getActiveSprint(sprints, today);
  if (active) return active;
  return sortSprints(sprints).find((sprint) => sprint.startDate > today);
}

function createSprintRecord(
  number: number,
  startDate: string,
  today = getTodayString()
): Sprint {
  const endDate = computeSprintEndDate(startDate);
  return {
    id: generateId(),
    name: buildSprintName(number),
    startDate,
    endDate,
    status: computeSprintStatus(startDate, endDate, today),
  };
}

export function ensureSprintContinuity(
  sprints: Sprint[],
  today = getTodayString()
): Sprint[] {
  let result = sortSprints(sprints.map((sprint) => syncSprintStatus(sprint, today)));

  if (result.length === 0) {
    const startDate = today < SPRINT_ANCHOR_START ? SPRINT_ANCHOR_START : today;
    return [createSprintRecord(1, startDate, today)];
  }

  const active = getActiveSprint(result, today);
  if (active) {
    const nextStart = getNextSprintStartDate(active.endDate);
    if (!hasSprintWithStartDate(result, nextStart)) {
      result.push(createSprintRecord(getNextSprintNumber(result), nextStart, today));
    }
  }

  let last = result[result.length - 1];
  while (today > last.endDate) {
    const nextStart = getNextSprintStartDate(last.endDate);
    const existing = result.find((sprint) => sprint.startDate === nextStart);
    if (existing) {
      last = existing;
      result = sortSprints(result.map((sprint) => syncSprintStatus(sprint, today)));
      if (today <= last.endDate) break;
      continue;
    }

    result.push(createSprintRecord(getNextSprintNumber(result), nextStart, today));
    result = sortSprints(result);
    last = result[result.length - 1];
    if (today <= last.endDate) break;
  }

  return sortSprints(result.map((sprint) => syncSprintStatus(sprint, today)));
}

export function validateSprintForm(
  form: { startDate: string; endDate: string; name: string },
  sprints: Sprint[],
  excludeId?: string
): string | null {
  if (!form.name.trim()) return "Sprint name is required";
  if (!form.startDate) return "Start date is required";
  if (!form.endDate) return "End date is required";

  const expectedEnd = computeSprintEndDate(form.startDate);
  if (form.endDate !== expectedEnd) {
    return `Sprint duration must be exactly ${SPRINT_DURATION_DAYS} days (${form.startDate} to ${expectedEnd})`;
  }

  if (
    hasOverlappingSprint(
      sprints,
      form.startDate,
      form.endDate,
      excludeId
    )
  ) {
    return "This sprint overlaps with an existing sprint";
  }

  return null;
}
