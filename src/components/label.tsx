import * as React from "react";
import { Label as LabelPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/**
 * A native `<label>` that names the control it pairs with through `htmlFor`/`id`, or wraps it.
 *
 * It dims beside a disabled control in two ways: `peer-disabled` when a sibling marked `peer`
 * comes first in the markup, and `group-data-disabled` when an ancestor carries `group` and
 * `data-disabled`.
 *
 * The `group` is deliberately unnamed: `Label` dims under any disabled group the caller marks,
 * not under one particular ancestor (`FieldLabel` is the one tied to `Field`, as
 * `group-data-disabled/field`). Naming it would break the documented `label/disabled-group`
 * usage. Any ancestor with `group` and `data-disabled` therefore dims the labels inside it.
 */
function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-xs/relaxed leading-none font-medium select-none group-data-disabled:pointer-events-none group-data-disabled:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
