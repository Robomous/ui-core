import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2Icon } from "lucide-react";

function Spinner({
  className,
  label = "Loading",
  ...props
}: React.ComponentProps<"svg"> & {
  /** The accessible name of the spinner, read by assistive technology: what is loading. */
  label?: string;
}) {
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label={label}
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export { Spinner };
