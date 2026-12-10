import * as React from "react";
import { Progress as ProgressPrimitive } from "radix-ui";

import { cn } from "cn";

/**
 * A determinate progress bar. `value` fills it by its share of `max`, and the
 * bar and the ARIA state always agree: a `max` that is not a number above 0
 * counts as 100, a `value` above `max` or below 0 is held to the nearer end,
 * and a `value` that is missing or not a number is indeterminate. This
 * component draws no indeterminate motion, so an indeterminate bar is an empty
 * track with no `aria-valuenow`; use `Spinner` or `LoadingDots` for work you
 * cannot measure.
 */
function Progress({
  className,
  value,
  max = 100,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & {
  /** The value that counts as full. Anything that is not a number above 0 counts as 100. */
  max?: number;
}) {
  // One normalisation feeds the root and the fill, so a reader who sees the
  // bar and one who hears it get the same answer. Radix ignores an invalid
  // `value` or `max` and warns; clamping first keeps what it announces and
  // what we draw from drifting apart.
  const safeMax = max > 0 ? max : 100;
  const safeValue =
    typeof value === "number" && !Number.isNaN(value)
      ? Math.min(safeMax, Math.max(0, value))
      : null;
  // The bar fills by the share of `max`, so `value={3} max={12}` reads a quarter.
  const percent = safeValue === null ? 0 : (safeValue / safeMax) * 100;
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={safeValue}
      max={safeMax}
      className={cn(
        "relative flex h-1 w-full items-center overflow-x-hidden rounded-md bg-muted",
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="size-full flex-1 bg-primary transition-transform"
        style={{ transform: `translateX(-${100 - percent}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
