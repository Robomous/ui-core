import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-7 w-full min-w-0 rounded-control border border-input bg-input/20 px-2 py-0.5 text-sm transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-xs/relaxed file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-focus-edge focus-visible:focus-ring-field focus-visible:[&[readonly]]:ring-0 hover:not-focus-visible:not-disabled:not-aria-invalid:field-hover disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:ring-3 aria-invalid:focus-visible:ring-destructive/30 md:text-xs/relaxed dark:bg-input/30 dark:aria-invalid:border-destructive/50 [&[inputmode=decimal]]:tabular-nums [&[inputmode=numeric]]:tabular-nums [&[type=number]]:tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
