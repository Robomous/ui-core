"use client";

import * as React from "react";
import { cn } from "cn";
import { Slider as SliderPrimitive } from "radix-ui";

/**
 * What tells the thumbs of a range apart: "minimum" and "maximum" for two, "n of N" for more.
 * A single thumb needs nothing beyond the slider's own name.
 */
function thumbSuffix(index: number, count: number) {
  if (count < 2) return undefined;
  if (count === 2) return index === 0 ? "minimum" : "maximum";
  return `${index + 1} of ${count}`;
}

/**
 * A Radix thumb is the element with `role="slider"`, so that is where the accessible name has to
 * land; on the root it names nothing a screen reader announces. `aria-label` and
 * `aria-labelledby` are therefore forwarded to the thumbs instead of the root. A range names each
 * thumb apart: "Price minimum" and "Price maximum", or "Price 1 of 3" for more than two values.
 *
 * The range fills with `selection`. A focused thumb wears the soft focus in the selection blue:
 * its edge turns `selection` and `focus-ring-selection` glows outside it.
 */
function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbLabels,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  /**
   * An accessible name for each thumb of a range, in order, replacing the generated
   * "minimum"/"maximum" or "n of N" names: `["Lowest price", "Highest price"]`. An entry that is
   * left out keeps the generated name.
   */
  thumbLabels?: string[];
  /** The lowest value the slider can take. */
  min?: number;
  /** The highest value the slider can take. */
  max?: number;
}) {
  // One thumb per value. Without a value, Radix starts at `[min]`, so a single thumb.
  const thumbCount = (value ?? defaultValue ?? [min]).length;
  const thumbId = React.useId();

  function thumbNaming(index: number) {
    const override = thumbLabels?.[index];
    if (override) return { "aria-label": override };
    // With no name of ours, Radix names the thumbs of a range "Minimum" and "Maximum" itself.
    if (!ariaLabel && !ariaLabelledBy) return {};
    const suffix = thumbSuffix(index, thumbCount);
    if (!suffix) return { "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy };
    // A thumb that points `aria-labelledby` at itself is named by the visible label, then its own
    // `aria-label`, the suffix.
    if (ariaLabelledBy) {
      const id = `${thumbId}-${index}`;
      return { id, "aria-label": suffix, "aria-labelledby": `${ariaLabelledBy} ${id}` };
    }
    return { "aria-label": `${ariaLabel} ${suffix}` };
  }

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-md bg-muted data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-selection select-none data-horizontal:h-full data-vertical:w-full"
        />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbCount }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          {...thumbNaming(index)}
          className="relative block size-3 shrink-0 rounded-md border border-ring bg-background ring-ring/30 transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-2 focus-visible:border-selection focus-visible:focus-ring-selection focus-visible:outline-hidden active:not-focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50"
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
