"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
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
 * The track is 6px and the range fills with `selection`. Each thumb is a 16px disc with a hairline
 * edge; a hover darkens the hairline and nothing else. While a thumb is dragged, or has keyboard
 * focus, the disc becomes a ring around a blue core and a bubble (`slider-value`) shows its value,
 * written by `Intl.NumberFormat` from `format` and `locale`, above the thumb (beside it when
 * vertical). The bubble is `aria-hidden`: the thumb already says the value, through
 * `aria-valuenow`, and through `aria-valuetext` when `format` is given.
 */
function Slider({
  className,
  defaultValue,
  value,
  onValueChange,
  onPointerDown,
  onLostPointerCapture,
  onPointerUp,
  onPointerCancel,
  min = 0,
  max = 100,
  thumbLabels,
  format,
  locale,
  showValue = true,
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
  /**
   * How the value is written, as `Intl.NumberFormat` options: `{ style: "unit", unit: "percent" }`
   * reads "60%", `{ style: "unit", unit: "meter-per-second", maximumFractionDigits: 1 }` reads
   * "1.6 m/s". It writes the bubble and, when given, each thumb's `aria-valuetext`, so a screen
   * reader hears the unit too.
   */
  format?: Intl.NumberFormatOptions;
  /**
   * The locale the value is written in (`"es-ES"` reads "1,6 m/s"). The runtime's when omitted;
   * on a server-rendered page, pass it, or the server and the browser may write different text.
   */
  locale?: Intl.LocalesArgument;
  /** Shows the value bubble while a thumb is dragged or has keyboard focus. */
  showValue?: boolean;
}) {
  // The values the thumbs show. Radix is always given them, so the bubble and Radix never disagree:
  // a caller's `value` when controlled, our own state (seeded by `defaultValue`) when not.
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? [min]);
  const values = value ?? uncontrolled;
  // From pointer down until the pointer is let go (Radix captures it on the part pressed, and the
  // loss of that capture bubbles here). A press on the track focuses the thumb it moves, so the
  // dragged thumb is the focused one.
  const [dragging, setDragging] = React.useState(false);
  const thumbId = React.useId();
  // Keyed on the options' content, so an inline `format` object does not rebuild it every render.
  const formatKey = JSON.stringify(format ?? null);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `format` is read through `formatKey`
  const formatter = React.useMemo(() => new Intl.NumberFormat(locale, format), [locale, formatKey]);

  function thumbNaming(index: number) {
    const override = thumbLabels?.[index];
    if (override) return { "aria-label": override };
    // With no name of ours, Radix names the thumbs of a range "Minimum" and "Maximum" itself.
    if (!ariaLabel && !ariaLabelledBy) return {};
    const suffix = thumbSuffix(index, values.length);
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
      data-dragging={dragging ? "" : undefined}
      value={values}
      onValueChange={(next) => {
        if (value === undefined) setUncontrolled(next);
        onValueChange?.(next);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented && !props.disabled && event.button === 0) setDragging(true);
      }}
      // The capture is lost on release; pointer up and cancel also end a drag whose captured thumb
      // went away mid-drag, when the loss is reported to the document instead of here.
      onLostPointerCapture={(event) => {
        onLostPointerCapture?.(event);
        setDragging(false);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        setDragging(false);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        setDragging(false);
      }}
      min={min}
      max={max}
      className={cn(
        "group/slider relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-horizontal:min-h-5 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:min-w-5 data-vertical:flex-col",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_12%,var(--background))] data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-selection select-none data-horizontal:h-full data-vertical:w-full"
        />
      </SliderPrimitive.Track>
      {values.map((thumbValue, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          {...thumbNaming(index)}
          aria-valuetext={format ? formatter.format(thumbValue) : undefined}
          className="group/slider-thumb relative block size-4 shrink-0 rounded-full border border-foreground/16 bg-background outline-hidden select-none after:absolute after:-inset-2 hover:border-foreground/42 focus-visible:border-selection focus-visible:bg-selection focus-visible:shadow-[inset_0_0_0_4px_var(--background)] group-data-dragging/slider:focus:border-selection group-data-dragging/slider:focus:bg-selection group-data-dragging/slider:focus:shadow-[inset_0_0_0_4px_var(--background)] data-disabled:pointer-events-none dark:border-background dark:bg-foreground dark:hover:border-[color-mix(in_oklab,var(--background)_55%,var(--foreground))] dark:focus-visible:border-[color-mix(in_oklab,var(--selection)_70%,var(--background))] dark:focus-visible:bg-[color-mix(in_oklab,var(--selection)_70%,var(--background))] dark:focus-visible:shadow-[inset_0_0_0_4px_var(--foreground)] dark:group-data-dragging/slider:focus:border-[color-mix(in_oklab,var(--selection)_70%,var(--background))] dark:group-data-dragging/slider:focus:bg-[color-mix(in_oklab,var(--selection)_70%,var(--background))] dark:group-data-dragging/slider:focus:shadow-[inset_0_0_0_4px_var(--foreground)]"
        >
          {showValue && (
            <span
              data-slot="slider-value"
              aria-hidden="true"
              className="pointer-events-none absolute z-10 rounded-control bg-foreground px-1.5 py-0.5 text-xs/4 font-medium whitespace-nowrap text-background tabular-nums opacity-0 scale-96 transition-[opacity,translate,scale] duration-120 ease-[cubic-bezier(0.23,1,0.32,1)] group-focus-visible/slider-thumb:scale-100 group-focus-visible/slider-thumb:opacity-100 group-focus-visible/slider-thumb:transition-none group-data-dragging/slider:group-focus/slider-thumb:scale-100 group-data-dragging/slider:group-focus/slider-thumb:opacity-100 group-data-dragging/slider:group-focus/slider-thumb:duration-150 group-data-horizontal/slider-thumb:bottom-[calc(100%+8px)] group-data-horizontal/slider-thumb:left-1/2 group-data-horizontal/slider-thumb:origin-bottom group-data-horizontal/slider-thumb:-translate-x-1/2 group-data-horizontal/slider-thumb:translate-y-1 group-data-horizontal/slider-thumb:group-focus-visible/slider-thumb:translate-y-0 group-data-horizontal/slider-thumb:group-data-dragging/slider:group-focus/slider-thumb:translate-y-0 group-data-vertical/slider-thumb:top-1/2 group-data-vertical/slider-thumb:left-[calc(100%+8px)] group-data-vertical/slider-thumb:origin-left group-data-vertical/slider-thumb:-translate-x-1 group-data-vertical/slider-thumb:-translate-y-1/2 group-data-vertical/slider-thumb:group-focus-visible/slider-thumb:translate-x-0 group-data-vertical/slider-thumb:group-data-dragging/slider:group-focus/slider-thumb:translate-x-0"
            >
              {formatter.format(thumbValue)}
            </span>
          )}
        </SliderPrimitive.Thumb>
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
