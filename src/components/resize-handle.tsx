"use client";

import * as React from "react";

import { cn } from "cn";

/** What moved the value: a pointer drag, a key, a reset (Enter or double click), or Escape mid-drag. */
type ResizeHandleChangeReason = "drag" | "keyboard" | "reset" | "cancel";

/** What `onValueChange` and `onValueCommit` are told beside the value. */
interface ResizeHandleChangeDetails {
  /** What moved the value. */
  reason: ResizeHandleChangeReason;
}

type ResizeHandleOrientation = "vertical" | "horizontal";

/** The size the default ceiling falls back to: the viewport, along the axis the handle resizes. */
function viewportSize(orientation: ResizeHandleOrientation) {
  if (typeof window === "undefined") return undefined;
  return orientation === "vertical" ? window.innerWidth : window.innerHeight;
}

/**
 * How many documents' worth of drags are in progress, so that two handles dragged at once (two
 * fingers) leave the page cursor in place until the last one ends.
 */
let activeDrags = 0;
const DRAG_ATTRIBUTE = "data-resize-handle-dragging";

function startPageDrag(orientation: ResizeHandleOrientation) {
  activeDrags += 1;
  document.documentElement.setAttribute(DRAG_ATTRIBUTE, orientation);
}

function endPageDrag() {
  activeDrags = Math.max(0, activeDrags - 1);
  if (activeDrags === 0) document.documentElement.removeAttribute(DRAG_ATTRIBUTE);
}

interface DragSession {
  pointerId: number;
  /** The pointer's coordinate along the axis when the drag started. */
  origin: number;
  /** The value when the drag started, restored by Escape. */
  startValue: number;
  /** The ceiling read when the drag started. */
  ceiling: number;
  /** +1 when moving the pointer towards the physical end (right, down) grows the panel. */
  sign: 1 | -1;
  /** The last value reported through `onValueChange`. */
  reported: number;
  /** A value waiting for the next animation frame. */
  pending: number | null;
  frame: number | null;
  /** The window's capture-phase Escape listener for the length of the drag. */
  onEscape: (event: KeyboardEvent) => void;
}

/** Stops listening for the drag's Escape and drops any frame still waiting. */
function releaseSession(current: DragSession) {
  if (current.frame !== null) cancelAnimationFrame(current.frame);
  current.frame = null;
  window.removeEventListener("keydown", current.onEscape, true);
}

/**
 * A window splitter for one edge of one panel: a focusable `role="separator"` that the reader
 * drags, or moves with the arrow keys, to set the panel's size in pixels. The caller owns the
 * panel, its size style, where the size is stored and any animation; the handle owns the
 * interaction and announces the size through `aria-valuenow` and `aria-valuetext`.
 *
 * It is not a panel group: there are no percentages, no nesting and no collapsing. Enter and a
 * double click reset to `resetValue` instead of collapsing the pane. Works controlled (`value` and
 * `onValueChange`) or uncontrolled (`defaultValue`). While a drag is in progress the handle carries
 * `data-dragging`, and the page keeps the resize cursor and selects no text.
 */
function ResizeHandle({
  className,
  controls,
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max,
  step = 16,
  largeStep = 64,
  resetValue: resetValueProp,
  side = "end",
  orientation = "vertical",
  getValueText,
  disabled = false,
  tabIndex,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  onKeyDown,
  onDoubleClick,
  onFocus,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "aria-label" | "children"> & {
  /** The `id` of the panel this handle resizes. It becomes `aria-controls`. */
  controls: string;
  /** The accessible name, such as "Resize details". Required: the handle has no text of its own. */
  "aria-label": string;
  /** The panel's size in pixels, when the parent owns it. Use with `onValueChange`. */
  value?: number;
  /**
   * The size in pixels the handle starts from when it owns the value. Without `value` or
   * `defaultValue`, the handle measures the panel named by `controls` once it mounts.
   */
  defaultValue?: number;
  /**
   * Called with each new size: once per animation frame while dragging, and once per key press.
   * Apply it to the panel. Writing it to the element's style directly, rather than through state,
   * keeps a heavy panel from re-rendering on every frame.
   */
  onValueChange?: (value: number, details: ResizeHandleChangeDetails) => void;
  /**
   * Called once when a size settles: at the end of a drag, after each key press and after a
   * reset. Persist the size here.
   */
  onValueCommit?: (value: number, details: ResizeHandleChangeDetails) => void;
  /** The smallest size in pixels. It wins over a ceiling that falls below it. */
  min?: number;
  /**
   * The largest size in pixels, or a function that returns it, read when a drag starts, on every
   * key press, on focus and when the window resizes, so a ceiling that depends on the layout
   * stays current. Defaults to the viewport's width (or height, for a horizontal handle).
   */
  max?: number | (() => number);
  /** How far one arrow key press moves, in pixels. */
  step?: number;
  /** How far an arrow key press with Shift held moves, in pixels. */
  largeStep?: number;
  /**
   * The size Enter and a double click go back to. Defaults to `defaultValue`; with neither, Enter
   * and double click do nothing.
   */
  resetValue?: number;
  /**
   * Which edge of the panel the handle sits on, in the writing direction: `"start"` for a panel
   * after the handle (a detail pane on the right in a left-to-right page), `"end"` for a panel
   * before it. Dragging and the arrow keys move the edge the way they point, mirrored in a
   * right-to-left page.
   */
  side?: "start" | "end";
  /**
   * `"vertical"` for an upright handle that resizes a width (Left and Right arrows),
   * `"horizontal"` for a lying one that resizes a height (Up and Down arrows).
   */
  orientation?: "vertical" | "horizontal";
  /** The text a screen reader reads for a size. Defaults to "N pixels". */
  getValueText?: (value: number) => string;
  /** Stops the handle from responding to pointer and keys and takes it out of the tab order. */
  disabled?: boolean;
}) {
  const controlled = valueProp !== undefined;
  const [internal, setInternal] = React.useState<number | undefined>(defaultValue);
  const value = controlled ? valueProp : (internal ?? min);
  const resetValue = resetValueProp ?? defaultValue;

  // The ceiling as last read, for `aria-valuemax` when it comes from a function or the viewport.
  // A number is used as it is, so a changed `max` shows on the next render.
  const [measuredCeiling, setMeasuredCeiling] = React.useState<number | undefined>(undefined);
  const [dragging, setDragging] = React.useState(false);
  const session = React.useRef<DragSession | null>(null);

  // The handlers that run outside React's own events (an animation frame, the window's resize
  // listener) read the latest props through this ref.
  const latest = React.useRef({ max, min, orientation, onValueChange, controlled });
  React.useLayoutEffect(() => {
    latest.current = { max, min, orientation, onValueChange, controlled };
  });

  /** Reads the ceiling now: `max` called if it is a function, never below `min`. */
  const readCeiling = React.useCallback(() => {
    const { max: maxNow, min: minNow, orientation: axis } = latest.current;
    const raw = typeof maxNow === "function" ? maxNow() : (maxNow ?? viewportSize(axis));
    const ceiling = raw !== undefined && Number.isFinite(raw) ? raw : Number.POSITIVE_INFINITY;
    return Math.max(minNow, ceiling);
  }, []);

  const refreshCeiling = React.useCallback(() => {
    const ceiling = readCeiling();
    setMeasuredCeiling(Number.isFinite(ceiling) ? ceiling : undefined);
    return ceiling;
  }, [readCeiling]);

  // The window is an external system: a ceiling that depends on it is read again when it resizes.
  React.useEffect(() => {
    refreshCeiling();
    window.addEventListener("resize", refreshCeiling);
    return () => window.removeEventListener("resize", refreshCeiling);
  }, [refreshCeiling]);

  // Without a value of either kind, start from the size the panel already has. Once there is a
  // size, later ones come from the handle itself.
  React.useEffect(() => {
    if (controlled || internal !== undefined) return;
    const panel = document.getElementById(controls);
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    setInternal(Math.round(orientation === "vertical" ? rect.width : rect.height));
  }, [controlled, internal, controls, orientation]);

  // A drag in progress when the handle unmounts leaves nothing behind on the page.
  React.useEffect(
    () => () => {
      const current = session.current;
      if (!current) return;
      releaseSession(current);
      session.current = null;
      endPageDrag();
    },
    [],
  );

  const ceiling = typeof max === "number" ? Math.max(min, max) : measuredCeiling;
  const clampTo = (size: number, top: number) => Math.min(Math.max(size, min), top);
  // What is announced: the value, inside the range as it was last read. A window that shrank below
  // the value shows the ceiling until the next key or drag moves from there.
  const shown = clampTo(value, ceiling ?? Number.POSITIVE_INFINITY);

  /** Reports a new size, and holds it when the handle owns the value. */
  const change = (next: number, details: ResizeHandleChangeDetails) => {
    if (!latest.current.controlled) setInternal(next);
    latest.current.onValueChange?.(next, details);
  };

  /** A key press or a reset: one change and one commit, or nothing when the size stays. */
  const settle = (target: number, reason: ResizeHandleChangeReason) => {
    const next = Math.round(clampTo(target, refreshCeiling()));
    // End against a ceiling that is not a number (a function that returned Infinity or NaN) has
    // nowhere to go.
    if (!Number.isFinite(next) || next === value) return;
    change(next, { reason });
    onValueCommit?.(next, { reason });
  };

  /** +1 when moving towards the physical end (right or down) grows the panel. */
  const growthSign = (element: HTMLElement): 1 | -1 => {
    const rtl = orientation === "vertical" && getComputedStyle(element).direction === "rtl";
    const towardsEnd = side === "end" ? 1 : -1;
    return (rtl ? -towardsEnd : towardsEnd) as 1 | -1;
  };

  const flush = (current: DragSession) => {
    if (current.frame !== null) cancelAnimationFrame(current.frame);
    current.frame = null;
    if (current.pending !== null && current.pending !== current.reported) {
      current.reported = current.pending;
      change(current.pending, { reason: "drag" });
    }
    current.pending = null;
  };

  /** Ends the drag in progress. Commits the size it reached, or restores the one it started from. */
  const endDrag = (element: HTMLElement, outcome: "commit" | "restore") => {
    const current = session.current;
    if (!current) return;
    session.current = null;
    flush(current);
    releaseSession(current);
    if (element.hasPointerCapture(current.pointerId)) {
      element.releasePointerCapture(current.pointerId);
    }
    endPageDrag();
    setDragging(false);
    if (outcome === "restore") {
      if (current.reported !== current.startValue) {
        change(current.startValue, { reason: "cancel" });
      }
    } else if (current.reported !== current.startValue) {
      onValueCommit?.(current.reported, { reason: "drag" });
    }
  };

  const coordinate = (event: React.PointerEvent) =>
    orientation === "vertical" ? event.clientX : event.clientY;

  /** Puts the size the pointer now points at in the session, reported on the next frame. */
  const track = (current: DragSession, event: React.PointerEvent) => {
    const delta = (coordinate(event) - current.origin) * current.sign;
    current.pending = Math.round(clampTo(current.startValue + delta, current.ceiling));
  };

  return (
    <div
      data-slot="resize-handle"
      role="separator"
      aria-orientation={orientation}
      aria-controls={controls}
      aria-valuenow={shown}
      aria-valuemin={min}
      aria-valuemax={ceiling}
      aria-valuetext={getValueText ? getValueText(shown) : `${shown} pixels`}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : (tabIndex ?? 0)}
      data-orientation={orientation}
      data-side={side}
      data-dragging={dragging ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "group/resize-handle relative z-10 shrink-0 touch-none outline-hidden select-none",
        // A 24px target (WCAG 2.5.8) that takes no room in the layout. It reaches 4px over the
        // edge before it and 20px into the region after it: a scroll container's scrollbar sits at
        // its inline-end (or block-end), which is the edge right before the handle, so the
        // scrollbar stays reachable.
        "data-vertical:-ms-1 data-vertical:-me-5 data-vertical:w-6 data-vertical:cursor-col-resize data-vertical:self-stretch",
        "data-horizontal:-mt-1 data-horizontal:-mb-5 data-horizontal:h-6 data-horizontal:cursor-row-resize data-horizontal:w-full",
        "data-disabled:pointer-events-none",
        className,
      )}
      onFocus={(event) => {
        onFocus?.(event);
        refreshCeiling();
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || disabled || session.current) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        const element = event.currentTarget;
        // Escape abandons the drag and puts the size back. It is heard on the window in the capture
        // phase, before a Dialog or Popover around the handle (which listen on the document) can
        // close on the same key, and wherever focus happens to be.
        const onEscape = (key: KeyboardEvent) => {
          if (key.key !== "Escape") return;
          key.preventDefault();
          key.stopPropagation();
          endDrag(element, "restore");
        };
        session.current = {
          pointerId: event.pointerId,
          origin: coordinate(event),
          startValue: value,
          ceiling: refreshCeiling(),
          sign: growthSign(element),
          reported: value,
          pending: null,
          frame: null,
          onEscape,
        };
        window.addEventListener("keydown", onEscape, true);
        try {
          element.setPointerCapture(event.pointerId);
        } catch {
          // A synthetic event's pointer is not active and cannot be captured; the drag still runs
          // for as long as the pointer stays over the handle.
        }
        startPageDrag(orientation);
        setDragging(true);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const current = session.current;
        if (!current || event.pointerId !== current.pointerId) return;
        track(current, event);
        // One report per animation frame, whatever the pointer's event rate.
        current.frame ??= requestAnimationFrame(() => {
          current.frame = null;
          if (session.current === current) flush(current);
        });
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        const current = session.current;
        if (current?.pointerId !== event.pointerId) return;
        // Where the pointer was released is where the drag ends, moved or not since the last frame.
        track(current, event);
        endDrag(event.currentTarget, "commit");
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        if (session.current?.pointerId === event.pointerId) endDrag(event.currentTarget, "commit");
      }}
      onLostPointerCapture={(event) => {
        onLostPointerCapture?.(event);
        if (session.current?.pointerId === event.pointerId) endDrag(event.currentTarget, "commit");
      }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event);
        if (event.defaultPrevented || disabled || resetValue === undefined) return;
        settle(resetValue, "reset");
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // Keys wait for a drag to end (its Escape is heard on the window), and a key held with Alt,
        // Control or Meta is the browser's or the page's shortcut, not a resize.
        if (event.defaultPrevented || disabled || session.current) return;
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const amount = event.shiftKey ? largeStep : step;
        const sign = growthSign(event.currentTarget);
        let target: number | undefined;
        if (orientation === "vertical" && event.key === "ArrowRight")
          target = value + amount * sign;
        else if (orientation === "vertical" && event.key === "ArrowLeft")
          target = value - amount * sign;
        else if (orientation === "horizontal" && event.key === "ArrowDown")
          target = value + amount * sign;
        else if (orientation === "horizontal" && event.key === "ArrowUp")
          target = value - amount * sign;
        else if (event.key === "Home") target = min;
        else if (event.key === "End") target = Number.POSITIVE_INFINITY;
        else if (event.key === "Enter" && resetValue !== undefined) {
          event.preventDefault();
          settle(resetValue, "reset");
          return;
        }
        if (target === undefined) return;
        event.preventDefault();
        settle(target, "keyboard");
      }}
      {...props}
    >
      <span
        data-slot="resize-handle-line"
        aria-hidden
        className={cn(
          "pointer-events-none absolute rounded-full bg-border transition-[background-color,box-shadow]",
          "group-data-vertical/resize-handle:inset-y-0 group-data-vertical/resize-handle:start-0.75 group-data-vertical/resize-handle:w-0.5",
          "group-data-horizontal/resize-handle:inset-x-0 group-data-horizontal/resize-handle:top-0.75 group-data-horizontal/resize-handle:h-0.5",
          // The line brightens after a short hover, so passing over it does not flash it, and at
          // once on focus and while dragging. Focus also draws the ring, so the change is a shape
          // as well as a colour.
          "group-hover/resize-handle:bg-ring group-hover/resize-handle:delay-150",
          "group-focus-visible/resize-handle:bg-ring group-focus-visible/resize-handle:delay-0 group-focus-visible/resize-handle:focus-ring",
          "group-data-dragging/resize-handle:bg-ring group-data-dragging/resize-handle:delay-0",
        )}
      />
    </div>
  );
}

export { ResizeHandle };
export type { ResizeHandleChangeDetails, ResizeHandleChangeReason };
