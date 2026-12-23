"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/*
 * AsciiLoader draws its glyphs in a row of fixed cells and repaints them from a
 * shared clock, outside React: a frame is a pure function of time, and a cell's
 * text node and `data-glyph` change only when its glyph or its role does. React
 * renders the cells once and never re-renders per frame.
 */

/** The clock: one step every 80 ms, like a terminal repainting a line. */
const STEP = 80;

/** How a glyph is painted: the moving edge (the accent), the track, or the filled part. */
type Glyph = "edge" | "track" | "fill";
type Cell = { g: string; k?: Glyph };

/* ------------------------------------------------------------------ ticker */

/** Returns `false` once it has nothing left to draw, which unsubscribes it. */
type Tick = (time: number) => boolean | void;

const ticks = new Set<Tick>();
let frameRequest = 0;
let lastStep = -1;

/**
 * One `requestAnimationFrame` loop for every loader on the page. It calls the
 * subscribers once per 80 ms step, with the time of the step, and stops
 * requesting frames when nobody is subscribed.
 */
function loop(now: number) {
  const step = Math.floor(now / STEP);
  if (step !== lastStep) {
    lastStep = step;
    for (const tick of ticks) {
      if (tick(step * STEP) === false) ticks.delete(tick);
    }
  }
  frameRequest = ticks.size ? requestAnimationFrame(loop) : 0;
}

function subscribe(tick: Tick) {
  ticks.add(tick);
  if (!frameRequest) {
    lastStep = -1;
    frameRequest = requestAnimationFrame(loop);
  }
  return () => {
    ticks.delete(tick);
    if (!ticks.size && frameRequest) {
      cancelAnimationFrame(frameRequest);
      frameRequest = 0;
    }
  };
}

/* ------------------------------------------------------- motion conditions */

const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Whether the reader asked for reduced motion. The server, which cannot know, assumes yes. */
function useReducedMotion() {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCE).matches,
    () => true,
  );
}

/** Whether the element is on screen, or within 64px of it. Without IntersectionObserver, yes. */
function useInView(ref: React.RefObject<Element | null>) {
  const [inView, setInView] = React.useState(false);
  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      { rootMargin: "64px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

/* ------------------------------------------------------------------ frames */

const cells = (text: string, k?: Glyph): Cell[] => Array.from(text, (g) => ({ g, k }));

const SPINNERS = {
  braille: ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"],
  line: ["|", "/", "-", "\\"],
  arc: ["◜", "◠", "◝", "◞", "◡", "◟"],
  blocks: ["▖", "▘", "▝", "▗"],
  dots: ["•··", "·•·", "··•", "·•·"],
} as const;

type SpinnerVariant = keyof typeof SPINNERS;

function spinnerFrame(variant: SpinnerVariant, time: number): Cell[] {
  const frames = SPINNERS[variant];
  const frame = frames[Math.floor(time / STEP) % frames.length]!;
  if (variant === "dots") return Array.from(frame, (g) => ({ g, k: g === "•" ? "edge" : "track" }));
  return [{ g: frame, k: "edge" }];
}

function spinnerRest(variant: SpinnerVariant): Cell[] {
  return variant === "dots" ? cells("···", "track") : [{ g: SPINNERS[variant][0], k: "track" }];
}

/** The bar's ten cells. The leading cell climbs this density ramp as its share fills. */
const BAR = 10;
const RAMP = "·.:-=+*#";

/** `"  74%"`: four characters, right-aligned, so the bar never moves as the number grows. */
const percentText = (value: number) => `${Math.round(value)}%`.padStart(4, " ");

/** `[#######-··]  74%`, for a value from 0 to 100. */
function barFrame(value: number): Cell[] {
  const filled = (value / 100) * BAR;
  const lead = Math.floor(filled);
  const out: Cell[] = [{ g: "[", k: "track" }];
  for (let i = 0; i < BAR; i++) {
    const share = Math.min(1, Math.max(0, filled - i));
    if (share >= 1) out.push({ g: "#", k: "fill" });
    else if (i === lead) out.push({ g: RAMP[Math.floor(share * RAMP.length)]!, k: "edge" });
    else out.push({ g: "·", k: "track" });
  }
  out.push({ g: "]", k: "track" }, { g: " " }, ...cells(percentText(value)));
  return out;
}

/** The indeterminate bar: a three-cell `<=>` that bounces along a twelve-cell track. */
const SWEEP = 12;
function sweepFrame(time: number, moving = true): Cell[] {
  const span = SWEEP - 3;
  const step = Math.floor(time / STEP) % (span * 2);
  const position = step <= span ? step : span * 2 - step;
  const out: Cell[] = [{ g: "[", k: "track" }];
  for (let i = 0; i < SWEEP; i++) {
    const j = i - position;
    out.push(
      j >= 0 && j < 3 ? { g: "<=>"[j]!, k: moving ? "edge" : "fill" } : { g: "·", k: "track" },
    );
  }
  out.push({ g: "]", k: "track" });
  return out;
}

/** Thinking: a sine travels left to right through ten cells, each drawn on a `·.oO` ramp. */
const WAVE = 10;
const WAVE_RAMP = "·.oO";
function waveFrame(time: number): Cell[] {
  const t = time / 1000;
  return Array.from({ length: WAVE }, (_, i) => {
    const height = (Math.sin(i * 0.7 - t * 6) + 1) / 2;
    const index = Math.min(3, Math.floor(height * 4));
    return { g: WAVE_RAMP[index]!, k: index === 3 ? "edge" : "track" };
  });
}

/** A value's roll toward a new one: 600 ms, easing out, drawn on the 80 ms clock. */
const ROLL = 600;
const easeOut = (t: number) => 1 - (1 - t) ** 4;

/* ------------------------------------------------------------------- glyphs */

/**
 * The row of cells. It renders the resting frame once, then writes frames
 * straight into the cells' text nodes: on the shared clock while `running`,
 * and the resting frame again whenever it stops.
 */
function AsciiLoaderGlyphs({
  rest,
  running,
  frame,
  restartKey,
}: {
  rest: Cell[];
  running: boolean;
  /** Draws the frame for a time, or returns `null` when there is nothing left to animate. */
  frame: ((time: number) => Cell[] | null) | null;
  /** A change restarts the animation: the bar's target value. */
  restartKey?: number;
}) {
  // The cells' first glyphs. React renders them once and never again, so it never
  // overwrites a frame the clock has written; the count is fixed per mode, because
  // the parent remounts this part when the mode changes.
  const [initial] = React.useState(rest);
  const refs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const frameRef = React.useRef(frame);
  frameRef.current = frame;
  const restKey = rest.map((cell) => cell.g + (cell.k ?? "")).join("|");
  const restRef = React.useRef(rest);
  restRef.current = rest;

  const write = React.useCallback((next: Cell[]) => {
    refs.current.forEach((element, i) => {
      if (!element) return;
      const cell = next[i] ?? { g: " " };
      const text = element.firstChild;
      if (text && text.nodeValue !== cell.g) text.nodeValue = cell.g;
      if (element.getAttribute("data-glyph") !== (cell.k ?? null)) {
        if (cell.k) element.setAttribute("data-glyph", cell.k);
        else element.removeAttribute("data-glyph");
      }
    });
  }, []);

  React.useLayoutEffect(() => {
    if (!running) write(restRef.current);
  }, [running, restKey, write]);

  // A layout effect, not a passive one: the commit that stops the loader unsubscribes it at once,
  // so no tick can land between the resting frame and the cleanup and draw over it.
  React.useLayoutEffect(() => {
    if (!running || !frameRef.current) return;
    return subscribe((time) => {
      const next = frameRef.current?.(time);
      if (!next) return false;
      write(next);
    });
  }, [running, restartKey, write]);

  return (
    <span
      data-slot="ascii-loader-glyphs"
      data-running={running ? "" : undefined}
      aria-hidden
      className="inline-flex flex-none leading-none whitespace-pre"
    >
      {initial.map((cell, i) => (
        <span
          key={i}
          ref={(element) => {
            refs.current[i] = element;
          }}
          data-slot="ascii-loader-cell"
          data-glyph={cell.k}
          // One advance per cell, so a glyph from a fallback font cannot push its neighbours.
          className="inline-block w-[1ch] text-center"
        >
          {cell.g}
        </span>
      ))}
    </span>
  );
}

/* ---------------------------------------------------------------- the part */

const asciiLoaderVariants = cva(
  "inline-flex max-w-full min-w-0 items-center gap-2 align-middle font-mono tabular-nums",
  {
    variants: {
      /**
       * What the glyphs draw. `braille`, `line`, `arc`, `blocks` and `dots` are frame spinners for
       * work of unknown length; `wave` is a glyph wave for an assistant that is thinking; `bar` is
       * a progress bar, determinate with a `value` and an indeterminate sweep without one.
       */
      variant: {
        braille: "",
        line: "",
        arc: "",
        blocks: "",
        dots: "",
        wave: "",
        bar: "",
      },
      /**
       * Who colours the glyphs. `accent` paints the moving edge `info`, the track
       * `muted-foreground` and the filled part `foreground`, whatever the text colour.
       * `inherit` draws every glyph in the current text colour, for a status-coloured line or a
       * solid surface the accent would sink into.
       */
      tone: {
        accent:
          "**:data-[glyph=edge]:text-info **:data-[glyph=fill]:text-foreground **:data-[glyph=track]:text-muted-foreground",
        inherit: "",
      },
    },
    defaultVariants: {
      variant: "braille",
      tone: "accent",
    },
  },
);

/** A number from 0 to 100, or `null` when `value` is missing or not a number. */
function percentOf(value: number | null | undefined) {
  return typeof value === "number" && !Number.isNaN(value)
    ? Math.min(100, Math.max(0, value))
    : null;
}

/**
 * A compact character loader for work in flight, set inline with the words that
 * name it: a frame spinner, a glyph wave for an assistant that is thinking, or a
 * bar, `[#######-··]  74%`, whose leading cell fills through a ramp of partial
 * glyphs so progress rolls rather than jumps.
 *
 * The glyphs are decoration and hidden from assistive technology; `children` is
 * the label. A spinner, the wave and the indeterminate bar are a polite
 * `role="status"` region named by the label. A bar with a `value` is a
 * `role="progressbar"` with `aria-valuenow`.
 *
 * Every loader on the page steps on one shared 80 ms clock, and only while it
 * is on screen: off screen, or under `prefers-reduced-motion`, a spinner holds
 * a still frame and a bar shows its value without rolling to it.
 */
function AsciiLoader({
  variant = "braille",
  tone = "accent",
  value,
  showLabel = true,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"span">, "role"> &
  VariantProps<typeof asciiLoaderVariants> & {
    /**
     * The bar's progress, from 0 to 100, clamped. A number makes `variant="bar"` determinate;
     * `null`, or no value, draws the indeterminate sweep. Other variants ignore it.
     */
    value?: number | null;
    /**
     * Whether the label is drawn. `false` keeps it for assistive technology only, for a loader
     * whose surroundings already say what is loading.
     */
    showLabel?: boolean;
    /** The label: the work in flight, in the present tense. `Deploying`, `Thinking`. */
    children: React.ReactNode;
  }) {
  const rootRef = React.useRef<HTMLSpanElement>(null);
  const labelId = React.useId();
  const inView = useInView(rootRef);
  const reduced = useReducedMotion();
  const running = inView && !reduced;

  const kind = variant ?? "braille";
  const percent = kind === "bar" ? percentOf(value) : null;
  const determinate = percent !== null;
  const mode = kind === "bar" ? (determinate ? "bar" : "sweep") : kind;

  // The bar's roll: where it is drawn now, and where it is going.
  const roll = React.useRef({ from: percent ?? 0, to: percent ?? 0, start: -1, at: percent ?? 0 });
  React.useLayoutEffect(() => {
    if (percent === null) return;
    const r = roll.current;
    if (r.to === percent && (running || r.at === percent)) return;
    if (running) {
      r.from = r.at;
      r.to = percent;
      r.start = -1;
    } else {
      r.from = r.to = r.at = percent;
    }
  }, [percent, running]);

  let rest: Cell[];
  let frame: ((time: number) => Cell[] | null) | null;
  if (mode === "bar") {
    rest = barFrame(percent!);
    frame = (time) => {
      const r = roll.current;
      if (r.from === r.to) {
        r.at = r.to;
        return null;
      }
      if (r.start < 0) r.start = time;
      const progress = Math.min(1, (time - r.start) / ROLL);
      r.at = r.from + (r.to - r.from) * easeOut(progress);
      if (progress >= 1) r.from = r.to;
      return barFrame(r.at);
    };
  } else if (mode === "sweep") {
    rest = sweepFrame(STEP * 4, false);
    frame = (time) => sweepFrame(time);
  } else if (mode === "wave") {
    rest = cells("·".repeat(WAVE), "track");
    frame = waveFrame;
  } else {
    rest = spinnerRest(mode);
    frame = (time) => spinnerFrame(mode, time);
  }

  const label = (
    <span
      id={labelId}
      data-slot="ascii-loader-label"
      className={showLabel ? "min-w-0 truncate" : "sr-only"}
    >
      {children}
    </span>
  );
  const glyphs = (
    <AsciiLoaderGlyphs
      key={mode}
      rest={rest}
      running={running}
      frame={frame}
      restartKey={percent ?? undefined}
    />
  );

  return (
    <span
      ref={rootRef}
      data-slot="ascii-loader"
      data-variant={kind}
      role={determinate ? "progressbar" : "status"}
      aria-labelledby={labelId}
      {...(determinate && {
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": Math.round(percent),
      })}
      className={cn(asciiLoaderVariants({ variant: kind, tone }), className)}
      {...props}
    >
      {glyphs}
      {label}
    </span>
  );
}

export { AsciiLoader, asciiLoaderVariants };
