"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Direction, Slider as SliderPrimitive } from "radix-ui";

import {
  THUMB,
  announcesText,
  labelledBy,
  textOf,
  useSliderBehavior,
  writtenText,
  type SliderText,
} from "../behaviors/slider.js";

/** A dot is drawn per step when the track has this many steps or fewer. */
const MAX_DOTS = 12;
/** The clear space the handle keeps from the label and the value, or it fades; a dot keeps more. */
const CLEAR = 6;
const DOT_CLEAR = 8;

/**
 * What tells the thumbs of a range apart: "minimum" and "maximum" for two, "n of N" for more.
 * A single thumb needs nothing beyond the slider's own name.
 */
function thumbSuffix(index: number, count: number) {
  if (count < 2) return undefined;
  if (count === 2) return index === 0 ? "minimum" : "maximum";
  return `${index + 1} of ${count}`;
}

/** A position along the track, from its start edge, as CSS: a thumb's centre or its edges. */
const centre = (f: number) => `calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${f})`;
const lowEdge = (f: number) => `calc((100% - ${THUMB}px) * ${f})`;
const highEdge = (f: number) => `calc(${THUMB}px + (100% - ${THUMB}px) * ${f})`;

/**
 * One 32px row that is the whole control, as the scrub field of a design tool: a `muted` trough,
 * and in it a raised block, the filled range, carrying the `label` at its start; the value is
 * written at the end (`slider-value`), on the block once the block reaches it. A thin handle
 * (`slider-handle`) sits 6px inside the block's end, in `ring` at 45%, firmer (65%) while the
 * reader interacts and 1.43 times longer on keyboard focus or a drag; it fades where it would
 * cross the label or the value. A track of 12 steps or fewer draws a dot per step. Neutral roles
 * only, in both themes: focus is the fields' (`focus-line-soft` inside, `focus-ring-field`
 * outside), hover the fields' `field-hover` veil, and `aria-invalid` a destructive edge.
 *
 * The pointer is this component's, not Radix's: a press anywhere on the row puts the value
 * there (the nearest thumb of a range), a drag follows 1:1, and a touch waits 4px to tell a drag
 * along the slider from the page's scroll. The keys are its own too, so the thumbs of a range
 * stop at each other (`minStepsBetweenThumbs` apart) instead of passing: arrows step, Page Up and
 * Page Down (or Shift with an arrow) step by ten, Home and End go to the focused thumb's bounds.
 * A keyboard step, or a controlled change, glides 150ms; a drag moves nothing on its own; under
 * reduced motion nothing glides. Radix keeps the roles, the thumbs' positions and focus, and the
 * form inputs; the interaction lives in `src/behaviors/slider.ts`.
 *
 * A Radix thumb is the element with `role="slider"`, so that is where the accessible name has to
 * land: `label`, `aria-label` and `aria-labelledby` name the thumbs, and `aria-invalid` and
 * `aria-describedby` land there too. A range names each thumb apart: "Price minimum" and "Price
 * maximum", or "Price 1 of 3" for more than two values. The value is written, and announced as
 * each thumb's `aria-valuetext`, by `valueText`, else `stepLabels`, else `format` and `locale`.
 */
function Slider({
  label,
  className,
  defaultValue,
  value,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  minStepsBetweenThumbs = 0,
  orientation = "horizontal",
  inverted = false,
  dir,
  disabled,
  thumbLabels,
  format,
  locale,
  showValue = true,
  stepLabels,
  valueText,
  ref,
  "aria-label": ariaLabelProp,
  "aria-labelledby": ariaLabelledByProp,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  /**
   * The name written inside the slider, at the start of the block (on top when vertical). It is
   * the thumbs' accessible name, through `aria-labelledby`, so the slider needs no other. A passed
   * `aria-labelledby` is added after it ("Opacity" then a unit written elsewhere, say), each id
   * once; a passed `aria-label` is ignored.
   */
  label?: React.ReactNode;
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
  /** The distance between two values the slider can take. */
  step?: number;
  /**
   * The fewest steps kept between two thumbs of a range: a thumb that reaches the other stops
   * there, by the pointer or the keys, and never passes it.
   */
  minStepsBetweenThumbs?: number;
  /**
   * `horizontal`, a 32px row; `vertical`, a 48px column that fills the height its parent gives it
   * (at least `10rem`), the label on top, the value at the foot, and Up raising the value.
   */
  orientation?: "horizontal" | "vertical";
  /** Grows the value from the other end: the right (the left, right to left), or the top. */
  inverted?: boolean;
  /**
   * How the value is written, as `Intl.NumberFormat` options: `{ style: "unit", unit: "percent" }`
   * reads "60%", `{ style: "unit", unit: "meter-per-second", maximumFractionDigits: 1 }` reads
   * "1.6 m/s". It writes the value and, when given, each thumb's `aria-valuetext`, so a screen
   * reader hears the unit too. `valueText` and `stepLabels` win over it.
   */
  format?: Intl.NumberFormatOptions;
  /**
   * The locale the value is written in (`"es-ES"` reads "1,6 m/s"). The runtime's when omitted;
   * on a server-rendered page, pass it, or the server and the browser may write different text.
   */
  locale?: Intl.LocalesArgument;
  /**
   * Writes the value inside the slider, at its end (at the foot when vertical): "60%", or "2–5"
   * for a range. The handle reads below 3:1 by design because this text carries the value (DESIGN,
   * *Surfaces, borders and focus*): a caller who sets `showValue={false}` must show the value
   * elsewhere, next to the slider.
   */
  showValue?: boolean;
  /**
   * A name for each step, from `min` in order: `["XS", "S", "M", "L", "XL"]` with `min={0}`,
   * `max={4}`. The step's name is written as the value ("M", or "S–L" for a range) and announced
   * as each thumb's `aria-valuetext`. A value with no name in the list (the list is shorter than
   * the steps) is written by `format` instead. `valueText` wins over it.
   */
  stepLabels?: string[];
  /**
   * Writes a value by hand, for a unit `Intl.NumberFormat` has no name for:
   * `` (v) => `${v} px` ``. Its text is written as the value ("a–b" for a range, from each thumb's
   * text) and announced as each thumb's `aria-valuetext`. Wins over `stepLabels` and `format`.
   */
  valueText?: (value: number) => string;
}) {
  const direction = Direction.useDirection(dir);
  const vertical = orientation === "vertical";
  const slider = useSliderBehavior({
    value,
    defaultValue,
    onValueChange,
    onValueCommit,
    min,
    max,
    step,
    minStepsBetweenThumbs,
    orientation,
    inverted,
    rtl: direction === "rtl",
    disabled,
  });
  const { values, dragging, held, fromStart, fraction, rootRef, thumbRefs, handlers } = slider;
  const id = React.useId();
  const labelId = `${id}-label`;
  const hasLabel = label != null;
  // A visible label comes first in the thumbs' name, then the caller's ids; `aria-label` is ignored.
  const ariaLabelledBy = labelledBy(hasLabel ? labelId : undefined, ariaLabelledByProp);
  const ariaLabel = hasLabel ? undefined : ariaLabelProp;
  // Keyed on the options' content, so an inline `format` object does not rebuild it every render.
  const formatKey = JSON.stringify(format ?? null);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `format` is read through `formatKey`
  const formatter = React.useMemo(() => new Intl.NumberFormat(locale, format), [locale, formatKey]);
  const text: SliderText = { valueText, stepLabels, min, step, formatter };
  const announces = announcesText(text, format);
  const invalid = ariaInvalid === true || ariaInvalid === "true";

  const handleRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const dotRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const labelRef = React.useRef<HTMLSpanElement | null>(null);
  const valueRef = React.useRef<HTMLSpanElement | null>(null);

  // ── Drawing ─────────────────────────────────────────────────────────────────────────────────

  // The steps, a dot each when there are few.
  const gaps = Math.round((max - min) / step);
  const dots =
    gaps > 0 && gaps <= MAX_DOTS ? Array.from({ length: gaps + 1 }, (_, i) => min + i * step) : [];

  // The block runs from `lo` to `hi` along the axis, from its start edge (the left, or the
  // bottom); each thumb sits at one of its ends, a third thumb of a range inside it.
  const points = values.map(fraction).sort((a, b) => a - b);
  const lo = values.length > 1 || !fromStart ? lowEdge(points[0]) : "0px";
  const hi = values.length > 1 || fromStart ? highEdge(points[points.length - 1]) : "100%";

  /**
   * The block's clip: from `lo` to `hi` along the axis, `inset` px inside the trough on every side
   * (and never less at the ends), its corner the trough's less the inset, so the two are concentric.
   */
  const clip = (inset: number) => {
    const r = `max(0px, calc(var(--radius-control) - ${inset}px))`;
    const start = `max(${inset}px, ${lo})`;
    const stop = `max(${inset}px, calc(100% - ${hi}))`;
    return vertical
      ? `inset(${stop} ${inset}px ${start} ${inset}px round ${r})`
      : `inset(${inset}px ${stop} ${inset}px ${start} round ${r})`;
  };
  const edge = vertical ? "bottom" : "left";

  // ── Collisions: a handle or a dot under the label or the value fades ──────────────────────────

  const fit = React.useRef(() => {});
  fit.current = () => {
    const root = rootRef.current;
    if (!root) return;
    const size = vertical ? root.clientHeight : root.clientWidth;
    const box = root.getBoundingClientRect();
    const taken: [number, number][] = [];
    for (const el of [labelRef.current, valueRef.current]) {
      const r = el?.getBoundingClientRect();
      if (!r?.width) continue;
      taken.push(
        vertical
          ? [box.bottom - r.bottom, box.bottom - r.top]
          : [r.left - box.left, r.right - box.left],
      );
    }
    const hits = (at: number, half: number) =>
      taken.some(([a, b]) => at + half > a && at - half < b);
    const at = (v: number) => THUMB / 2 + (size - THUMB) * fraction(v);
    values.forEach((v, i) =>
      handleRefs.current[i]?.toggleAttribute("data-covered", hits(at(v), 1 + CLEAR)),
    );
    dots.forEach((v, i) =>
      dotRefs.current[i]?.toggleAttribute("data-covered", hits(at(v), 1.5 + DOT_CLEAR)),
    );
  };
  React.useLayoutEffect(() => fit.current());
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => fit.current());
    for (const el of [root, labelRef.current, valueRef.current]) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [rootRef, hasLabel, showValue]);

  // ── Names ───────────────────────────────────────────────────────────────────────────────────

  function naming(index: number) {
    const override = thumbLabels?.[index];
    if (override) return { "aria-label": override };
    // With no name of ours, Radix names the thumbs of a range "Minimum" and "Maximum" itself.
    if (!ariaLabel && !ariaLabelledBy) return {};
    const suffix = thumbSuffix(index, values.length);
    if (!suffix) return { "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy };
    // A thumb that points `aria-labelledby` at itself is named by the visible label, then its own
    // `aria-label`, the suffix.
    if (ariaLabelledBy) {
      const thumbId = `${id}-${index}`;
      return {
        id: thumbId,
        "aria-label": suffix,
        "aria-labelledby": `${ariaLabelledBy} ${thumbId}`,
      };
    }
    return { "aria-label": `${ariaLabel} ${suffix}` };
  }

  // The block's clip glides with a keyboard step and stays put under a drag.
  const glide =
    "transition-[clip-path] duration-150 ease-[cubic-bezier(0.77,0,0.175,1)] group-data-dragging/slider:transition-none";

  return (
    <SliderPrimitive.Root
      ref={(el: HTMLSpanElement | null) => {
        rootRef.current = el;
        if (typeof ref === "function") return ref(el);
        if (ref) ref.current = el;
      }}
      data-slot="slider"
      data-dragging={dragging ? "" : undefined}
      data-held={held ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      value={values}
      onValueChange={slider.emit}
      min={min}
      max={max}
      step={step}
      minStepsBetweenThumbs={minStepsBetweenThumbs}
      orientation={orientation}
      inverted={inverted}
      dir={dir}
      disabled={disabled}
      // The caller's handler runs first; its `preventDefault` skips ours on a key or a press.
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) handlers.onKeyDown(event);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!event.defaultPrevented) handlers.onPointerDown(event);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        handlers.onPointerMove(event);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        handlers.onPointerUp(event);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        handlers.onPointerCancel(event);
      }}
      onLostPointerCapture={(event) => {
        onLostPointerCapture?.(event);
        handlers.onLostPointerCapture(event);
      }}
      className={cn(
        // The trough: `muted` (the fields' `input/30` in dark, darker than the block) edged by a
        // `border` hairline, with a control's corner (#290).
        "group/slider relative flex rounded-control bg-muted text-sm inset-ring-1 inset-ring-border select-none dark:bg-input/30",
        // The whole row is the target. A swipe across the axis scrolls the page.
        "data-horizontal:h-8 data-horizontal:w-full data-horizontal:touch-pan-y data-horizontal:items-center",
        "data-vertical:h-full data-vertical:min-h-40 data-vertical:w-12 data-vertical:touch-pan-x data-vertical:flex-col data-vertical:items-center",
        // A fine pointer's cursor names the axis a drag scrubs.
        !disabled &&
          "data-horizontal:pointer-fine:cursor-ew-resize data-vertical:pointer-fine:cursor-ns-resize",
        // The fields' hover veil, absent while focused, disabled or invalid, as on a field.
        "hover:pointer-fine:not-data-disabled:not-has-[[data-slot=slider-thumb]:focus-visible]:not-has-[[data-slot=slider-thumb][aria-invalid=true]]:field-hover",
        // Focus is the field focus of a field with no border to darken (the filled InputGroup's):
        // a 1px line of `--focus-edge` drawn over the block by the pseudo-element, and the halo
        // outside. Invalid keeps a destructive edge, and its halo turns destructive on focus.
        "after:pointer-events-none after:absolute after:inset-0 after:z-20 after:rounded-control",
        "has-[[data-slot=slider-thumb]:focus-visible]:focus-ring-field has-[[data-slot=slider-thumb]:focus-visible]:after:focus-line-soft",
        "data-invalid:after:inset-ring-1 data-invalid:after:inset-ring-destructive dark:data-invalid:after:inset-ring-destructive/70",
        "data-invalid:has-[[data-slot=slider-thumb]:focus-visible]:after:inset-ring-destructive data-invalid:has-[[data-slot=slider-thumb]:focus-visible]:ring-3 data-invalid:has-[[data-slot=slider-thumb]:focus-visible]:ring-destructive/30",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
      // Radix sets `touch-action: none` inline, which would stop a swipe across the axis from
      // scrolling the page; undefined drops it, and the `touch-pan-*` classes apply.
      style={{ touchAction: undefined, ...props.style }}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-control"
      >
        {dots.map((m, i) => (
          <span
            key={m}
            ref={(el) => {
              dotRefs.current[i] = el;
            }}
            aria-hidden="true"
            data-slot="slider-step"
            data-orientation={orientation}
            // A dot under a handle is the handle's, so it never pokes out either side of it.
            data-at={values.some((v) => Math.abs(v - m) < step / 1000) ? "" : undefined}
            style={{ [edge]: centre(fraction(m)) }}
            className="absolute size-0.75 rounded-full bg-foreground/30 data-at:opacity-0 data-covered:opacity-0 data-horizontal:top-1/2 data-horizontal:-translate-x-1/2 data-horizontal:-translate-y-1/2 data-vertical:left-1/2 data-vertical:-translate-x-1/2 data-vertical:translate-y-1/2"
          />
        ))}
        {/* The raised block: a hairline (a clip 2px inside the trough) under the block (3px
            inside), the pair lifted by the small drop shadow. Opaque, so the dots inside the
            range and the hover veil stay under it. */}
        <span aria-hidden="true" className="absolute inset-0 drop-shadow-sm">
          <span
            style={{ clipPath: clip(2) }}
            className={cn("absolute inset-0 bg-foreground/10 dark:bg-foreground/20", glide)}
          />
          <span
            data-slot="slider-range"
            data-orientation={orientation}
            style={{ clipPath: clip(3) }}
            className={cn(
              // In dark the block is `foreground/15` laid over `background`, so it stays opaque.
              "absolute inset-0 bg-background dark:bg-linear-to-r dark:from-foreground/15 dark:to-foreground/15",
              glide,
            )}
          />
        </span>
      </SliderPrimitive.Track>
      {hasLabel && (
        <span
          ref={labelRef}
          id={labelId}
          data-slot="slider-label"
          data-orientation={orientation}
          className="pointer-events-none relative z-10 truncate text-foreground data-horizontal:ms-3 data-horizontal:max-w-[55%] data-vertical:mt-2 data-vertical:max-w-[calc(100%-8px)]"
        >
          {label}
        </span>
      )}
      {showValue && (
        <span
          ref={valueRef}
          data-slot="slider-value"
          // Each thumb already says its value, through `aria-valuenow` and `aria-valuetext`.
          aria-hidden="true"
          data-orientation={orientation}
          className="pointer-events-none relative z-10 shrink-0 whitespace-nowrap text-muted-foreground tabular-nums data-horizontal:ms-auto data-horizontal:me-3 data-vertical:mt-auto data-vertical:mb-2"
        >
          {writtenText(values, text)}
        </span>
      )}
      {values.map((thumbValue, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          ref={(el: HTMLSpanElement | null) => {
            thumbRefs.current[index] = el;
          }}
          {...naming(index)}
          aria-valuetext={announces ? textOf(thumbValue, text) : undefined}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          className="group/slider-thumb relative z-5 flex shrink-0 items-center justify-center outline-hidden data-horizontal:h-8 data-horizontal:w-3 data-vertical:h-3 data-vertical:w-12 data-disabled:pointer-events-none"
        >
          <span
            ref={(el) => {
              handleRefs.current[index] = el;
            }}
            aria-hidden="true"
            data-slot="slider-handle"
            data-orientation={orientation}
            className={cn(
              "block rounded-[calc(var(--radius-mark)/2)] bg-ring/45 transition-[opacity,scale,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-covered:opacity-0",
              "data-horizontal:h-3.5 data-horizontal:w-0.5 data-vertical:h-0.5 data-vertical:w-5",
              // Firmer while the reader interacts: a fine pointer's hover, keyboard focus, a drag,
              // a finger down.
              !disabled && "pointer-fine:group-hover/slider:bg-ring/65",
              "group-has-[[data-slot=slider-thumb]:focus-visible]/slider:bg-ring/65 group-data-dragging/slider:bg-ring/65 group-data-held/slider:bg-ring/65",
              // Longer on keyboard focus, or while its thumb is dragged.
              "data-horizontal:group-focus-visible/slider-thumb:scale-y-143 data-horizontal:group-data-dragging/slider:group-focus/slider-thumb:scale-y-143",
              "data-vertical:group-focus-visible/slider-thumb:scale-x-140 data-vertical:group-data-dragging/slider:group-focus/slider-thumb:scale-x-140",
            )}
          />
        </SliderPrimitive.Thumb>
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
