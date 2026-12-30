"use client";

/**
 * The interaction of the Slider (#297): its values, the pointer, the keys and the glide, and no
 * styling. `src/components/slider.tsx` renders it over Radix Slider, which keeps the roles, the
 * thumbs' positions and focus, and the form inputs.
 *
 * It is our own code (ADR 0001, section 1, step 6) because Radix's own handling (1.6, when it
 * was written) could not do three things the design asks for:
 *
 * - **Thumbs that stop at each other.** Radix sorts the values, so a thumb pushed past its
 *   neighbour swaps with it and focus jumps to the other thumb. Here a thumb stops at its
 *   neighbour, `minStepsBetweenThumbs` apart, by the pointer and by the keys.
 * - **A touch slop with the page's scroll handed off.** Radix moves the value on `pointerdown`.
 *   Here a mouse or a pen moves it on the press, but a touch waits 4px: a move along the axis
 *   is a drag, one across it is left to the page (`touch-action` lets the browser scroll, and
 *   cancel the pointer), and a tap sets the value on release.
 * - **Home and End for the focused thumb.** Before 1.9, Radix moved the first thumb to `min` on
 *   Home and the last to `max` on End, whichever thumb had focus; here the focused thumb goes to its own
 *   bounds, as the WAI-ARIA APG slider pattern describes
 *   (https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/).
 *
 * The press lands the handle's centre under the pointer (Radix maps the track proportionally),
 * and a commit reports the values the slider shows after the gesture, so a controlled slider that
 * refused a change never commits the refused value. A keyboard step, or a controlled change,
 * glides the thumbs 150ms by a transform (FLIP); a drag moves nothing on its own; under reduced
 * motion nothing glides.
 *
 * It also holds what the slider says, apart from how it is drawn: the text of a value
 * (`valueText`, then `stepLabels`, then the number format) and the ids that name the thumbs.
 */
import * as React from "react";

/** The strong ease-in-out a keyboard step glides on: the block starts and lands. */
export const GLIDE = "cubic-bezier(0.77, 0, 0.175, 1)";
export const GLIDE_MS = 150;
/** The thumb's box along the axis, in px; the handle is drawn on its centre line. */
export const THUMB = 12;
/** How far a touch travels before it is a drag, in px: under it, it may still be a scroll. */
export const SLOP = 4;

const PAGE_KEYS = ["PageUp", "PageDown"];
const ARROW_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

/** The end the value grows from. */
export type Slide = "from-left" | "from-right" | "from-bottom" | "from-top";

/** The keys that lower the value, by the end the value grows from (Radix's own table). */
const BACK_KEYS: Record<Slide, readonly string[]> = {
  "from-left": ["PageDown", "ArrowDown", "ArrowLeft"],
  "from-right": ["PageDown", "ArrowDown", "ArrowRight"],
  "from-bottom": ["PageDown", "ArrowDown", "ArrowLeft"],
  "from-top": ["PageDown", "ArrowUp", "ArrowLeft"],
};

/** Where the value grows from, as Radix decides it: the left or the bottom unless flipped. */
export function slideOf(vertical: boolean, inverted: boolean, rtl: boolean): Slide {
  if (vertical) return inverted ? "from-top" : "from-bottom";
  return rtl === inverted ? "from-left" : "from-right";
}

/** The number of decimals a step has, which every value is rounded to. */
export function decimalsOf(step: number): number {
  return (String(step).split(".")[1] ?? "").length;
}

/** The value nearest `v` that the slider can take: on a step from `min`, inside `min`..`max`. */
export function snap(v: number, min: number, max: number, step: number): number {
  const snapped = Number((Math.round((v - min) / step) * step + min).toFixed(decimalsOf(step)));
  return Math.min(max, Math.max(min, snapped));
}

/** The bounds a thumb keeps: its neighbours, `gap` apart, so it never passes them. */
export function bounds(
  index: number,
  values: readonly number[],
  min: number,
  max: number,
  gap: number,
) {
  return [
    index > 0 ? values[index - 1] + gap : min,
    index < values.length - 1 ? values[index + 1] - gap : max,
  ] as const;
}

/** The thumb a press at `v` moves: the nearest; on a tie, the one on the side of the press. */
export function nearest(values: readonly number[], v: number): number {
  let best = 0;
  for (let i = 1; i < values.length; i++) {
    const d = Math.abs(values[i] - v);
    const b = Math.abs(values[best] - v);
    if (d < b || (d === b && v > values[i])) best = i;
  }
  return best;
}

/**
 * The value a key asks for, before it is snapped and bounded, or `undefined` for a key that means
 * nothing here: an arrow steps, Page Up and Page Down (or Shift with an arrow) step by ten, Home
 * and End go to the thumb's bounds.
 */
export function keyTarget(
  key: string,
  shift: boolean,
  current: number,
  [lo, hi]: readonly [number, number],
  step: number,
  slide: Slide,
): number | undefined {
  if (key === "Home") return lo;
  if (key === "End") return hi;
  if (!PAGE_KEYS.includes(key) && !ARROW_KEYS.includes(key)) return undefined;
  const skip = PAGE_KEYS.includes(key) || shift;
  const back = BACK_KEYS[slide].includes(key);
  return current + step * (skip ? 10 : 1) * (back ? -1 : 1);
}

/** How the slider writes a value: the caller's text, a step's name, or a number format. */
export interface SliderText {
  /** Writes a value by hand; wins over `stepLabels` and the format. */
  valueText?: ((value: number) => string) | undefined;
  /** One name per step from `min`; a value past the last name falls back to the format. */
  stepLabels?: readonly string[] | undefined;
  min: number;
  step: number;
  /** `Intl.NumberFormat` with ES2023's `formatRange`, past the library's ES2022 types. */
  formatter: Intl.NumberFormat & { formatRange?: (start: number, end: number) => string };
}

/** Whether the caller writes the values (`valueText` or `stepLabels`) instead of a number format. */
function custom({ valueText, stepLabels }: SliderText) {
  return valueText != null || Boolean(stepLabels?.length);
}

/**
 * The text of one value, which the slider writes and each thumb announces as `aria-valuetext`:
 * `valueText(value)`, else the name of its step (`stepLabels[round((value - min) / step)]`), else
 * the formatted number, which is also the fallback for a step with no name.
 */
export function textOf(v: number, text: SliderText): string {
  if (text.valueText) return text.valueText(v);
  if (text.stepLabels?.length) {
    const label = text.stepLabels[Math.round((v - text.min) / text.step)];
    if (label != null) return label;
  }
  return text.formatter.format(v);
}

/**
 * The value as the slider writes it: one value's text, or a range's. A range of the caller's
 * texts joins each thumb's with an en dash ("S–L"); a range of numbers is written in the
 * locale's own way by `formatRange` ("2–5", "20% – 80%") where the runtime has it.
 */
export function writtenText(values: readonly number[], text: SliderText): string {
  const range = text.formatter.formatRange;
  if (
    !custom(text) &&
    values.length === 2 &&
    values[0] !== values[1] &&
    typeof range === "function"
  ) {
    return range.call(text.formatter, values[0], values[1]);
  }
  return values.map((v) => textOf(v, text)).join("–");
}

/** Whether each thumb carries `aria-valuetext`: only when its text says more than the number. */
export function announcesText(text: SliderText, format: unknown): boolean {
  return custom(text) || format != null;
}

/**
 * The thumbs' `aria-labelledby`: the visible label's id, then the caller's ids, each once.
 * Without a visible label, the caller's ids as given.
 */
export function labelledBy(
  labelId: string | undefined,
  ids: string | undefined,
): string | undefined {
  if (!labelId) return ids;
  const all = [labelId, ...(ids?.split(/\s+/) ?? [])].filter(Boolean);
  return [...new Set(all)].join(" ");
}

/** One pointer on the slider, from press to release. */
type Gesture = {
  id: number;
  touch: boolean;
  index: number;
  x: number;
  y: number;
  /** A drag (or a mouse press), as opposed to a touch that has not yet moved past the slop. */
  active: boolean;
  /**
   * A touch that moved past the slop across the axis: a swipe, the page's. It never becomes a drag
   * or a tap, even when the browser does not take the pan and cancel the pointer (a page it
   * cannot scroll, or a pan it has not started yet).
   */
  swiped: boolean;
  before: number[];
};

export interface SliderBehaviorOptions {
  value: number[] | undefined;
  defaultValue: number[] | undefined;
  onValueChange: ((value: number[]) => void) | undefined;
  onValueCommit: ((value: number[]) => void) | undefined;
  min: number;
  max: number;
  step: number;
  minStepsBetweenThumbs: number;
  orientation: "horizontal" | "vertical";
  inverted: boolean;
  /** The resolved reading direction. */
  rtl: boolean;
  disabled: boolean | undefined;
}

type Span = HTMLSpanElement;

/**
 * The Slider's interaction. Returns the values to draw, whether a pointer drags or is down, where
 * a value sits along the track (`fraction`, 0 at the start edge: the left, or the bottom), the
 * refs the root and the thumbs take, and the handlers the root takes. A handler of the caller's
 * runs first, and a `preventDefault` from it skips ours on `keydown` and `pointerdown`.
 */
export function useSliderBehavior(options: SliderBehaviorOptions) {
  const { value, onValueChange, min, max, step, disabled } = options;
  const [uncontrolled, setUncontrolled] = React.useState(options.defaultValue ?? [min]);
  const values = value ?? uncontrolled;
  // The latest values, ahead of a render while a drag emits several changes between two.
  const valuesRef = React.useRef(values);
  valuesRef.current = values;
  // A pointer drags (a mouse press, or a touch past the slop) until it is let go.
  const [dragging, setDragging] = React.useState(false);
  // A pointer is down on the slider, a touch that may not be a drag yet included.
  const [held, setHeld] = React.useState(false);
  // The values before a gesture or a key, waiting for the render that shows the result.
  const pendingCommit = React.useRef<number[] | null>(null);
  const [, rendered] = React.useReducer((n: number) => n + 1, 0);

  const vertical = options.orientation === "vertical";
  const slide = slideOf(vertical, options.inverted, options.rtl);
  const fromStart = slide === "from-left" || slide === "from-bottom";
  const fraction = (v: number) => {
    const p = max === min ? 0 : (v - min) / (max - min);
    return fromStart ? p : 1 - p;
  };
  const gap = options.minStepsBetweenThumbs * step;

  const rootRef = React.useRef<Span | null>(null);
  const thumbRefs = React.useRef<(Span | null)[]>([]);
  const gesture = React.useRef<Gesture | null>(null);
  const previous = React.useRef(values);

  function emit(next: number[]) {
    if (String(next) === String(valuesRef.current)) return;
    valuesRef.current = next;
    if (value === undefined) setUncontrolled(next);
    onValueChange?.(next);
  }

  /** Moves one thumb to `raw`, snapped and kept inside its bounds. */
  function place(index: number, raw: number) {
    const base = valuesRef.current;
    const [lo, hi] = bounds(index, base, min, max, gap);
    const next = base.slice();
    // Rounded again: a neighbour plus the gap (0.1 + 0.2) can land between two decimals.
    next[index] = Number(
      Math.min(hi, Math.max(lo, snap(raw, min, max, step))).toFixed(decimalsOf(step)),
    );
    emit(next);
  }

  /** Commits once the slider has rendered what the change left it showing. */
  function commitAfterRender(before: number[]) {
    pendingCommit.current = before;
    rendered();
  }

  React.useLayoutEffect(() => {
    const before = pendingCommit.current;
    if (!before) return;
    pendingCommit.current = null;
    if (String(values) !== String(before)) options.onValueCommit?.(values);
  });

  /** The value under the pointer, with the handle's centre on it. */
  function valueAt(event: React.PointerEvent) {
    const rect = rootRef.current!.getBoundingClientRect();
    const span = (vertical ? rect.height : rect.width) - THUMB;
    const offset = (vertical ? rect.bottom - event.clientY : event.clientX - rect.left) - THUMB / 2;
    const f = Math.min(1, Math.max(0, span > 0 ? offset / span : 0));
    return min + (fromStart ? f : 1 - f) * (max - min);
  }

  function begin(g: Gesture, event: React.PointerEvent) {
    g.active = true;
    setDragging(true);
    place(g.index, valueAt(event));
  }

  function end(event: React.PointerEvent, cancelled: boolean) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    gesture.current = null;
    // A tap puts the value where it landed, on release.
    if (!cancelled && !g.active && !g.swiped && g.touch) place(g.index, valueAt(event));
    if (rootRef.current?.hasPointerCapture(event.pointerId)) {
      rootRef.current.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
    setHeld(false);
    commitAfterRender(g.before);
  }

  function onKeyDown(event: React.KeyboardEvent<Span>) {
    const thumb = (event.target as HTMLElement).closest('[data-slot="slider-thumb"]');
    const index = thumbRefs.current.findIndex((el) => el != null && el === thumb);
    if (index < 0 || disabled) return;
    // A key acts on what the reader sees: a controlled slider that refused the last change
    // starts from the value it shows.
    valuesRef.current = values;
    const target = keyTarget(
      event.key,
      event.shiftKey,
      values[index],
      bounds(index, values, min, max, gap),
      step,
      slide,
    );
    if (target === undefined) return;
    // Radix's own handler is skipped: the keys are handled here.
    event.preventDefault();
    place(index, target);
    commitAfterRender(values);
  }

  function onPointerDown(event: React.PointerEvent<Span>) {
    // Radix's own handler is skipped: the pointer is handled here.
    event.preventDefault();
    if (disabled || event.button !== 0 || gesture.current) return;
    valuesRef.current = values;
    const index = nearest(values, valueAt(event));
    thumbRefs.current[index]?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    rootRef.current?.setPointerCapture(event.pointerId);
    const g: Gesture = {
      id: event.pointerId,
      touch: event.pointerType === "touch",
      index,
      x: event.clientX,
      y: event.clientY,
      active: false,
      swiped: false,
      before: values,
    };
    gesture.current = g;
    setHeld(true);
    // A mouse or a pen moves the value on the press; a touch waits to see whether it is a tap, a
    // drag along the slider or the page's scroll.
    if (!g.touch) begin(g, event);
  }

  function onPointerMove(event: React.PointerEvent<Span>) {
    event.preventDefault();
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    if (!g.active) {
      if (g.swiped) return;
      const dx = event.clientX - g.x;
      const dy = g.y - event.clientY;
      const [along, across] = vertical ? [dy, dx] : [dx, dy];
      // The other axis is the page's: `touch-action` lets the browser take it, and cancel this.
      // A swipe across stays the page's even if the browser does not take it: no drag, no tap.
      if (g.touch && Math.abs(across) >= SLOP && Math.abs(across) > Math.abs(along)) {
        g.swiped = true;
        return;
      }
      if (Math.abs(along) < SLOP) return;
      if (g.touch && Math.abs(across) > Math.abs(along)) return;
      begin(g, event);
      return;
    }
    place(g.index, valueAt(event));
  }

  // A change that is not a drag (a key, a controlled value) glides: the thumb is put back where
  // it was by a transform and let go, while the block's clip transitions with it. A glide that
  // starts mid-glide starts from where the thumb is drawn.
  React.useLayoutEffect(() => {
    const before = previous.current;
    previous.current = values;
    const root = rootRef.current;
    if (before === values || dragging || !root) return;
    if (typeof DOMMatrixReadOnly === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const size = vertical ? root.clientHeight : root.clientWidth;
    values.forEach((v, i) => {
      const was = before[i];
      const el = thumbRefs.current[i];
      if (was === undefined || was === v || !el) return;
      const moved = (fraction(v) - fraction(was)) * (size - THUMB);
      const current = getComputedStyle(el).transform;
      const matrix = new DOMMatrixReadOnly(current === "none" ? undefined : current);
      const from = vertical ? matrix.m42 + moved : matrix.m41 - moved;
      el.style.transition = "none";
      el.style.transform = vertical ? `translateY(${from}px)` : `translateX(${from}px)`;
      void el.offsetWidth;
      el.style.transition = `transform ${GLIDE_MS}ms ${GLIDE}`;
      el.style.transform = "";
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the values change
  }, [values]);

  // A drag that starts mid-glide takes the thumb to the pointer at once.
  React.useLayoutEffect(() => {
    if (!dragging) return;
    for (const el of thumbRefs.current) {
      if (!el) continue;
      el.style.transition = "none";
      el.style.transform = "";
    }
  }, [dragging]);

  return {
    values,
    dragging,
    held,
    fromStart,
    fraction,
    rootRef,
    thumbRefs,
    /** Radix reports no change of its own here; this keeps the one path for one. */
    emit,
    handlers: {
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp: (event: React.PointerEvent<Span>) => {
        event.preventDefault();
        end(event, false);
      },
      onPointerCancel: (event: React.PointerEvent<Span>) => end(event, true),
      onLostPointerCapture: (event: React.PointerEvent<Span>) => end(event, true),
    },
  };
}
