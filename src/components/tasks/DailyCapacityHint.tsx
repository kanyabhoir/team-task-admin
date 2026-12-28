import { cn } from "@/lib/utils";
import type { DailyCapacityInfo } from "@/utils/capacity";

interface DailyCapacityHintProps {
  capacity: DailyCapacityInfo;
  className?: string;
}

export function DailyCapacityHint({ capacity, className }: DailyCapacityHintProps) {
  const { usedHours, remainingHours, wouldExceed, totalHours, maxHours } =
    capacity;
  const atLimit = remainingHours === 0 && !wouldExceed;

  return (
    <div className={cn("space-y-1", className)}>
      <p
        className={cn(
          "text-xs",
          wouldExceed
            ? "font-medium text-red-600"
            : atLimit
              ? "font-medium text-amber-600"
              : "text-slate-500"
        )}
      >
        Daily capacity: {usedHours}h assigned · {remainingHours}h remaining
        (max {maxHours}h)
        {capacity.requestedHours > 0 && (
          <span>
            {" "}
            · New total would be {totalHours}h
          </span>
        )}
      </p>
      {wouldExceed && (
        <p className="text-xs text-red-600">
          Cannot assign this task. Only {remainingHours}h of capacity remains
          for this date. Reduce estimated hours or choose another date.
        </p>
      )}
    </div>
  );
}
