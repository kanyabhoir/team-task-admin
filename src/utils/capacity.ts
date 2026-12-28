import type { Task } from "@/types";

export const DAILY_CAPACITY_HOURS = 9;

export interface DailyCapacityInfo {
  usedHours: number;
  remainingHours: number;
  maxHours: number;
  wouldExceed: boolean;
  requestedHours: number;
  totalHours: number;
}

export class CapacityExceededError extends Error {
  capacityInfo: DailyCapacityInfo;

  constructor(capacityInfo: DailyCapacityInfo) {
    super(formatCapacityError(capacityInfo));
    this.name = "CapacityExceededError";
    this.capacityInfo = capacityInfo;
  }
}

export function getDailyEstimatedHours(
  tasks: Task[],
  memberId: string,
  date: string,
  excludeTaskId?: string
): number {
  return tasks
    .filter(
      (t) =>
        t.memberId === memberId &&
        t.date === date &&
        t.id !== excludeTaskId
    )
    .reduce((sum, t) => sum + (t.estimatedHours ?? 0), 0);
}

export function checkDailyCapacity(
  tasks: Task[],
  memberId: string,
  date: string,
  requestedHours = 0,
  excludeTaskId?: string
): DailyCapacityInfo {
  const usedHours = getDailyEstimatedHours(
    tasks,
    memberId,
    date,
    excludeTaskId
  );
  const maxHours = DAILY_CAPACITY_HOURS;
  const totalHours = usedHours + requestedHours;
  const remainingHours = Math.max(0, maxHours - usedHours);

  return {
    usedHours,
    remainingHours,
    maxHours,
    requestedHours,
    totalHours,
    wouldExceed: totalHours > maxHours,
  };
}

export function formatCapacityError(info: DailyCapacityInfo): string {
  return `Daily capacity exceeded. Only ${info.remainingHours}h remaining of ${info.maxHours}h for this date.`;
}
