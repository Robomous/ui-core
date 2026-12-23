"use client";

import * as React from "react";
import { CheckIcon } from "lucide-react";
import { Progress as ProgressPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/** How a `Progress` draws: one track, a cell per stage, or a ring. */
type ProgressType = "bar" | "segments" | "circle";

/** What `announcementLabel` is told when the stage changes or the work completes. */
type ProgressAnnouncement = {
  /** The name of the progress: `label` when it is a string, else `aria-label`. */
  name: string;
  /** The current stage's name, or `null` once complete or when there are no stages. */
  stage: string | null;
  /** The current stage's position, from 0. */
  index: number;
  /** How many stages there are. */
  count: number;
  /** Whether the value has reached `max`. */
  complete: boolean;
};

/**
 * A critically damped spring (ω = 30 rad/s, ζ = 1): 95% of the way in about 160 ms, and the
 * count lands in about 250 ms. A value that arrives mid-flight keeps the
 * current velocity instead of restarting, so a burst of updates reads as one motion.
 */
const OMEGA = 30;
/** The cells a `segments` progress draws when it has no named stages. */
const UNNAMED_SEGMENTS = 10;
const RADIUS = 8;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** How far into stage `index` of `count` a percent is, from 0 to 1. */
function stageFraction(percent: number, count: number, index: number) {
  return Math.min(1, Math.max(0, (percent / 100) * count - index));
}

function stageState(fraction: number) {
  return fraction >= 0.9995 ? "done" : fraction > 0.0005 ? "current" : "pending";
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Moves a number toward `target` on a spring and hands every frame to `write`, which touches the
 * DOM directly (a transform, a text node), so React does not re-render per frame. `null` holds
 * still (indeterminate). Under reduced motion, read when a value arrives, the value is drawn at
 * once. `structure` names what React may have mounted anew (another type, other stages): when it
 * changes, the drawn value is written to the new elements before they paint.
 */
function useSpringValue(target: number | null, write: (value: number) => void, structure: string) {
  const writeRef = React.useRef(write);
  const position = React.useRef(target ?? 0);
  const velocity = React.useRef(0);
  const frame = React.useRef(0);

  React.useLayoutEffect(() => {
    writeRef.current = write;
  });

  React.useLayoutEffect(() => {
    writeRef.current(position.current);
  }, [structure]);

  React.useEffect(() => {
    if (target === null) return;
    if (prefersReducedMotion() || typeof requestAnimationFrame !== "function") {
      position.current = target;
      velocity.current = 0;
      writeRef.current(target);
      return;
    }
    let last = 0;
    const step = (now: number) => {
      // The closed form of a critically damped spring, stepped by the real frame time: it is exact
      // at any frame rate and cannot overshoot, where a numeric step would depend on the frame.
      const dt = last ? Math.min(0.1, Math.max(0, (now - last) / 1000)) : 1 / 60;
      last = now;
      const offset = position.current - target;
      const lead = velocity.current + OMEGA * offset;
      const decay = Math.exp(-OMEGA * dt);
      position.current = target + (offset + lead * dt) * decay;
      velocity.current = (velocity.current - OMEGA * lead * dt) * decay;
      // A spring that arrives with speed to spare could pass a target that moved only a little;
      // a measurement never reads past what was reported, so it lands instead.
      const crossed = Math.sign(position.current - target) * Math.sign(offset) < 0;
      if (
        crossed ||
        (Math.abs(position.current - target) < 0.05 && Math.abs(velocity.current) < 1)
      ) {
        position.current = target;
        velocity.current = 0;
        writeRef.current(target);
        return;
      }
      writeRef.current(position.current);
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [target]);
}

function defaultAnnouncement({ name, stage, index, count, complete }: ProgressAnnouncement) {
  const lead = name ? `${name}: ` : "";
  if (complete) return `${lead}complete`;
  if (stage === null) return "";
  return `${lead}${stage}, stage ${index + 1} of ${count}`;
}

/**
 * A progress indicator. `value` fills it by its share of `max`, and the drawing and the ARIA
 * state always agree: a `max` that is not a number above 0 counts as 100, a `value` above `max`
 * or below 0 is held to the nearer end, and a `value` that is missing or not a number is
 * indeterminate, drawn as a loop with no `aria-valuenow`.
 *
 * With no `label` and no `stages`, a `bar` is the bare 4px track of 0.6 and the root is that
 * track. A `label` adds a header with the caption (which names the progressbar) and the overall
 * percent; `stages` names the steps of the work, each with its own percent. `type` draws it as
 * one track (`bar`), a cell per stage (`segments`) or a ring (`circle`). The value moves on a
 * spring that keeps up with bursts of updates and counts up in tabular numbers; reduced motion
 * draws it at once.
 */
function Progress({
  className,
  value,
  max = 100,
  type = "bar",
  label,
  stages,
  announce = false,
  indeterminateLabel = "Preparing",
  announcementLabel = defaultAnnouncement,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & {
  /** The value that counts as full. Anything that is not a number above 0 counts as 100. */
  max?: number;
  /**
   * How it draws: `bar`, one track; `segments`, one cell per stage (ten unnamed cells when there
   * are no `stages`); `circle`, a ring with the caption and the percent beside it.
   */
  type?: ProgressType;
  /**
   * The visible caption: what is progressing. It names the progressbar (unless `aria-label` or
   * `aria-labelledby` is passed) and brings a header with the overall percent.
   */
  label?: React.ReactNode;
  /**
   * The names of the steps of the work, in order, each an equal share of it. On `bar` they are
   * a legend under the track, on `segments` one cell each; every stage shows a check once done
   * and its own percent while it is the current one. Ignored by `circle`.
   */
  stages?: string[];
  /**
   * Speak stage changes and completion in a polite live region beside the progressbar, never
   * per value. Turn it on for the one progress a view is about, not for every row of a list.
   */
  announce?: boolean;
  /** What the header says in place of the percent while the value is indeterminate. */
  indeterminateLabel?: React.ReactNode;
  /** The words `announce` speaks, from the stage and the name. Defaults to English. */
  announcementLabel?: (announcement: ProgressAnnouncement) => string;
}) {
  // One normalisation feeds the root, the drawing and the live region, so a reader who sees the
  // bar and one who hears it get the same answer. Radix ignores an invalid `value` or `max` and
  // warns; clamping first keeps what it announces and what we draw from drifting apart.
  const safeMax = max > 0 ? max : 100;
  const safeValue =
    typeof value === "number" && !Number.isNaN(value)
      ? Math.min(safeMax, Math.max(0, value))
      : null;
  // The bar fills by the share of `max`, so `value={3} max={12}` reads a quarter.
  const percent = safeValue === null ? null : (safeValue / safeMax) * 100;

  const labelId = React.useId();
  // A ring has no legend, so it has no stages to draw or to speak.
  const named = type === "circle" ? [] : (stages ?? []);
  const hasLabel = label !== undefined && label !== null && label !== false && label !== "";
  const cellCount = type === "segments" ? named.length || UNNAMED_SEGMENTS : 0;
  const legend = type !== "circle" && named.length > 0;
  const bare = type === "bar" && !hasLabel && !legend;

  // The drawn value lives in the DOM, written per frame; React renders the first frame only, so
  // a re-render never fights the spring.
  const [first] = React.useState(() => percent ?? 0);
  const fill = React.useRef<HTMLDivElement>(null);
  const cells = React.useRef<Array<HTMLDivElement | null>>([]);
  const items = React.useRef<Array<HTMLLIElement | null>>([]);
  const locals = React.useRef<Array<HTMLSpanElement | null>>([]);
  const arc = React.useRef<SVGCircleElement>(null);
  const count = React.useRef<HTMLSpanElement>(null);

  const structure = `${type}:${cellCount}:${named.length}`;
  useSpringValue(
    percent,
    (v) => {
      if (fill.current) fill.current.style.transform = `translateX(-${100 - v}%)`;
      for (let i = 0; i < cellCount; i++) {
        const cell = cells.current[i];
        if (cell)
          cell.style.transform = `translateX(-${100 - stageFraction(v, cellCount, i) * 100}%)`;
      }
      for (let i = 0; i < named.length; i++) {
        const f = stageFraction(v, named.length, i);
        const item = items.current[i];
        const state = stageState(f);
        if (item && item.dataset.state !== state) item.dataset.state = state;
        const local = locals.current[i];
        const text = `${Math.round(f * 100)}%`;
        if (local && local.textContent !== text) local.textContent = text;
      }
      if (arc.current) {
        arc.current.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - v / 100));
        // At zero a round cap would still draw a dot.
        arc.current.style.opacity = v < 0.5 ? "0" : "1";
      }
      const text = String(Math.round(v));
      if (count.current && count.current.textContent !== text) count.current.textContent = text;
    },
    structure,
  );

  // While the length is unknown no stage is done or current, whatever was drawn before; the
  // spring writes them again from where it stands once a value returns.
  const indeterminate = percent === null;
  React.useLayoutEffect(() => {
    if (!indeterminate) return;
    for (const item of items.current) if (item) item.dataset.state = "pending";
  }, [indeterminate, structure]);

  const ariaName =
    props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined
      ? {}
      : hasLabel
        ? { "aria-labelledby": labelId }
        : {};

  // Spoken only when the stage changes: the text is a function of the stage, not of the value.
  const stageIndex =
    percent === null || named.length === 0
      ? -1
      : Math.min(named.length - 1, Math.floor((percent / 100) * named.length));
  const announcement =
    percent === null
      ? ""
      : announcementLabel({
          name: typeof label === "string" ? label : (props["aria-label"] ?? ""),
          stage: percent >= 100 || stageIndex < 0 ? null : (named[stageIndex] ?? null),
          index: Math.max(0, stageIndex),
          count: named.length,
          complete: percent >= 100,
        });

  const loop = "hidden group-data-[state=indeterminate]/progress:block";
  const drawn = "group-data-[state=indeterminate]/progress:hidden";

  const percentText = (
    <span
      data-slot="progress-value"
      aria-hidden="true"
      className="shrink-0 text-sm/none font-medium tabular-nums"
    >
      <span className={drawn}>
        <span ref={count}>{Math.round(first)}</span>
        <span className="text-xs font-normal text-muted-foreground">%</span>
      </span>
      <span className={cn(loop, "text-xs font-normal text-muted-foreground")}>
        {indeterminateLabel}
      </span>
    </span>
  );

  const caption = !hasLabel ? null : (
    <span id={labelId} data-slot="progress-label" className="min-w-0 truncate font-medium">
      {label}
    </span>
  );

  const stageItem = (name: string, i: number) => (
    <>
      <CheckIcon
        aria-hidden="true"
        className="hidden size-3 shrink-0 text-foreground group-data-[state=done]/stage:inline"
      />
      <span className="min-w-0 truncate group-data-[state=current]/stage:font-medium group-data-[state=pending]/stage:text-muted-foreground">
        {name}
      </span>
      <span
        ref={(node) => {
          locals.current[i] = node;
        }}
        className="ml-auto hidden shrink-0 text-muted-foreground tabular-nums group-data-[state=current]/stage:inline"
      >
        {`${Math.round(stageFraction(first, named.length, i) * 100)}%`}
      </span>
    </>
  );

  const stageAttrs = (i: number) => ({
    ref: (node: HTMLLIElement | null) => {
      items.current[i] = node;
    },
    "data-slot": "progress-stage",
    "data-state": stageState(stageFraction(first, named.length, i)),
  });

  let body: React.ReactNode;
  if (type === "circle") {
    body = (
      <>
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          data-slot="progress-ring"
          className="size-5 shrink-0 -rotate-90"
        >
          <circle
            cx="10"
            cy="10"
            r={RADIUS}
            fill="none"
            strokeWidth="2.5"
            className="stroke-muted"
          />
          <circle
            ref={arc}
            data-slot="progress-indicator"
            cx="10"
            cy="10"
            r={RADIUS}
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            className={cn("stroke-progress", drawn)}
            style={{
              strokeDashoffset: CIRCUMFERENCE * (1 - first / 100),
              opacity: first < 0.5 ? 0 : 1,
            }}
          />
          <circle
            cx="10"
            cy="10"
            r={RADIUS}
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={`${CIRCUMFERENCE * 0.28} ${CIRCUMFERENCE}`}
            className={cn(
              "origin-center stroke-progress [transform-box:fill-box] group-data-[state=indeterminate]/progress:animate-[progress-spin_0.8s_linear_infinite]",
              loop,
            )}
          />
        </svg>
        {caption ? (
          <>
            <span className="flex min-w-0 flex-1">{caption}</span>
            {percentText}
          </>
        ) : null}
      </>
    );
  } else if (type === "segments") {
    body = (
      <>
        {caption ? (
          <div data-slot="progress-header" className="flex items-baseline justify-between gap-3">
            {caption}
            {percentText}
          </div>
        ) : null}
        <ol
          aria-hidden="true"
          data-slot="progress-segments"
          className={cn("grid gap-y-1.5", legend ? "gap-x-2" : "gap-x-1")}
          style={{ gridTemplateColumns: `repeat(${cellCount}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cellCount }, (_, i) => {
            const name = named[i];
            return (
              <li
                key={i}
                {...(name === undefined ? {} : stageAttrs(i))}
                className="group/stage flex min-w-0 flex-col gap-1.5"
              >
                <div
                  data-slot="progress-track"
                  className="relative h-1.5 overflow-hidden rounded-[calc(var(--radius-mark)/2)] bg-muted"
                >
                  <div
                    ref={(node) => {
                      cells.current[i] = node;
                    }}
                    data-slot="progress-indicator"
                    className={cn("absolute inset-0 bg-progress", drawn)}
                    style={{
                      transform: `translateX(-${100 - stageFraction(first, cellCount, i) * 100}%)`,
                    }}
                  />
                  <div
                    className={cn(
                      "absolute inset-0 bg-progress opacity-15 animate-[progress-pulse_1.6s_cubic-bezier(0.77,0,0.175,1)_infinite]",
                      loop,
                    )}
                    style={{ animationDelay: `${i * 180}ms` }}
                  />
                </div>
                {name === undefined ? null : (
                  <span className="flex min-w-0 items-center gap-x-1">{stageItem(name, i)}</span>
                )}
              </li>
            );
          })}
        </ol>
      </>
    );
  } else {
    const stripes = (
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-y-0 -left-9 w-[calc(100%+4.5rem)] animate-[progress-stripes_0.6s_linear_infinite] bg-[repeating-linear-gradient(-45deg,var(--color-progress)_0_6px,color-mix(in_oklab,var(--color-progress)_35%,transparent)_6px_12px)]",
          loop,
        )}
      />
    );
    const indicator = (
      <ProgressPrimitive.Indicator
        ref={fill}
        data-slot="progress-indicator"
        className={cn(
          bare
            ? "size-full flex-1 bg-progress"
            : "absolute inset-0 rounded-[calc(var(--radius-mark)/2)] bg-progress",
          drawn,
        )}
        style={{ transform: `translateX(-${100 - first}%)` }}
      />
    );
    body = bare ? (
      <>
        {indicator}
        {stripes}
      </>
    ) : (
      <>
        {caption ? (
          <div data-slot="progress-header" className="flex items-baseline justify-between gap-3">
            {caption}
            {percentText}
          </div>
        ) : null}
        <div
          data-slot="progress-track"
          className="relative h-2 overflow-hidden rounded-[calc(var(--radius-mark)/2)] bg-muted"
        >
          {indicator}
          {stripes}
        </div>
        {legend ? (
          <ol
            aria-hidden="true"
            data-slot="progress-stages"
            className="flex flex-wrap gap-x-3 gap-y-1"
          >
            {named.map((name, i) => (
              <li key={i} {...stageAttrs(i)} className="group/stage flex items-center gap-1">
                {stageItem(name, i)}
              </li>
            ))}
          </ol>
        ) : null}
      </>
    );
  }

  return (
    <>
      <ProgressPrimitive.Root
        data-slot="progress"
        data-type={type}
        value={safeValue}
        max={safeMax}
        {...ariaName}
        className={cn(
          "group/progress",
          bare
            ? "relative flex h-1 w-full items-center overflow-x-hidden rounded-[calc(var(--radius-mark)/2)] bg-muted"
            : type === "circle"
              ? "flex items-center gap-2 text-xs"
              : "flex w-full flex-col gap-2 text-xs",
          className,
        )}
        {...props}
      >
        {body}
      </ProgressPrimitive.Root>
      {announce ? (
        <span data-slot="progress-status" role="status" className="sr-only">
          {announcement}
        </span>
      ) : null}
    </>
  );
}

export { Progress, type ProgressAnnouncement, type ProgressType };
