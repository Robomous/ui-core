import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AsciiLoader } from "../../src/components/ascii-loader";

/** The glyphs a loader draws, as one string: what a sighted reader sees beside the label. */
function glyphs(container: HTMLElement, index = 0) {
  return container.querySelectorAll('[data-slot="ascii-loader-glyphs"]')[index]!.textContent;
}

/**
 * A page the reader can scroll and a clock the test turns by hand: reduced motion off, an
 * IntersectionObserver whose entries the test reports, and a requestAnimationFrame queue.
 */
function stubMotion() {
  const observers: IntersectionObserverCallback[] = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        observers.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        media: query,
        matches: false,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList,
  );
  let queue = new Map<number, FrameRequestCallback>();
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    queue.set(++id, callback);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (handle: number) => queue.delete(handle));
  return {
    /** Reports every observed loader as on screen, or off it. */
    see(isIntersecting: boolean) {
      act(() => {
        for (const callback of observers) {
          callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
        }
      });
    },
    /** Reports the observed loaders on screen or off it, outside `act`, as the browser does. */
    report(isIntersecting: boolean) {
      for (const callback of observers) {
        callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
      }
    },
    /** Runs the frames requested so far, at `now` milliseconds. */
    frame(now: number) {
      const run = queue;
      queue = new Map();
      act(() => run.forEach((callback) => callback(now)));
    },
    /** The same, outside `act`. */
    run(now: number) {
      const run = queue;
      queue = new Map();
      run.forEach((callback) => callback(now));
    },
    pending: () => queue.size,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("AsciiLoader semantics", () => {
  it("is a status named by its label, with the glyphs hidden", () => {
    const { container } = render(<AsciiLoader>Deploying almacen-norte</AsciiLoader>);
    const status = screen.getByRole("status", { name: "Deploying almacen-norte" });
    expect(status.textContent).toContain("Deploying almacen-norte");
    const hidden = container.querySelector('[data-slot="ascii-loader-glyphs"]')!;
    expect(hidden.getAttribute("aria-hidden")).toBe("true");
    expect(hidden.textContent).toBe("⠋");
  });

  it("keeps its name for assistive technology when the label is not drawn", () => {
    render(
      <AsciiLoader variant="dots" showLabel={false}>
        Loading flows
      </AsciiLoader>,
    );
    expect(screen.getByRole("status", { name: "Loading flows" })).toBeTruthy();
  });

  it("draws each spinner's resting frame in fixed cells", () => {
    const variants = ["braille", "line", "arc", "blocks", "dots", "wave"] as const;
    const { container } = render(
      <>
        {variants.map((variant) => (
          <AsciiLoader key={variant} variant={variant}>
            {variant}
          </AsciiLoader>
        ))}
      </>,
    );
    expect(variants.map((_, i) => glyphs(container, i))).toEqual([
      "⠋",
      "|",
      "◜",
      "▖",
      "···",
      "··········",
    ]);
  });

  it("is a progressbar with its value when the bar has one", () => {
    const { container } = render(
      <AsciiLoader variant="bar" value={74}>
        Inspection B-0412
      </AsciiLoader>,
    );
    const bar = screen.getByRole("progressbar", { name: "Inspection B-0412" });
    expect(bar.getAttribute("aria-valuenow")).toBe("74");
    expect(bar.getAttribute("aria-valuemin")).toBe("0");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
    expect(screen.queryByRole("status")).toBeNull();
    // Seven cells full, the eighth four-tenths up the ramp, the number right-aligned.
    expect(glyphs(container)).toBe("[#######-··]  74%");
  });

  it("holds a value out of range to the nearer end", () => {
    const { rerender } = render(
      <AsciiLoader variant="bar" value={150}>
        Export
      </AsciiLoader>,
    );
    expect(screen.getByRole("progressbar", { name: "Export" }).getAttribute("aria-valuenow")).toBe(
      "100",
    );
    rerender(
      <AsciiLoader variant="bar" value={-5}>
        Export
      </AsciiLoader>,
    );
    expect(screen.getByRole("progressbar", { name: "Export" }).getAttribute("aria-valuenow")).toBe(
      "0",
    );
  });

  it("is an indeterminate status when the bar has no value", () => {
    const { container } = render(
      <AsciiLoader variant="bar" value={null}>
        Waiting for AMR-07
      </AsciiLoader>,
    );
    expect(screen.getByRole("status", { name: "Waiting for AMR-07" })).toBeTruthy();
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(glyphs(container)).toBe("[····<=>·····]");
  });

  it("passes props through and merges className last", () => {
    render(
      <AsciiLoader className="text-xs" data-testid="loader" id="deploy">
        Deploying
      </AsciiLoader>,
    );
    const root = screen.getByTestId("loader");
    expect(root.getAttribute("data-slot")).toBe("ascii-loader");
    expect(root.getAttribute("id")).toBe("deploy");
    expect(root.className).toMatch(/text-xs$/);
  });
});

// `tests/setup.ts` answers every media query that names no width with `matches: true`, so a
// loader in jsdom runs under reduced motion unless a test stubs the motion conditions.
describe("AsciiLoader motion", () => {
  it("holds still under reduced motion and shows a new value at once", () => {
    const { container, rerender } = render(
      <AsciiLoader variant="bar" value={20}>
        Upload
      </AsciiLoader>,
    );
    rerender(
      <AsciiLoader variant="bar" value={90}>
        Upload
      </AsciiLoader>,
    );
    expect(glyphs(container)).toBe("[#########·]  90%");
  });

  it("steps on the clock while on screen and stops off screen", () => {
    const motion = stubMotion();
    const { container } = render(<AsciiLoader variant="line">Thinking</AsciiLoader>);
    expect(motion.pending()).toBe(0);

    const row = container.querySelector('[data-slot="ascii-loader-glyphs"]')!;
    expect(row.hasAttribute("data-running")).toBe(false);

    motion.see(true);
    expect(row.hasAttribute("data-running")).toBe(true);
    motion.frame(0);
    expect(glyphs(container)).toBe("|");
    motion.frame(80);
    expect(glyphs(container)).toBe("/");
    motion.frame(120);
    expect(glyphs(container)).toBe("/");
    motion.frame(160);
    expect(glyphs(container)).toBe("-");

    motion.see(false);
    expect(row.hasAttribute("data-running")).toBe(false);
    expect(motion.pending()).toBe(0);
    expect(glyphs(container)).toBe("|");
  });

  it("keeps the resting frame when a tick lands right after it stops (regression)", async () => {
    // Firefox in CI: the observer reported the loader off screen, React committed and the resting
    // frame was written, and a clock tick landed before React's passive effects ran. The tick was
    // still subscribed, drew a running frame over the resting one, and the loader froze there.
    // Outside `act`, React runs this render as a scheduled task and flushes passive effects in a
    // later one, so a frame can be run in between, as the browser did.
    const motion = stubMotion();
    const { container } = render(<AsciiLoader variant="line">Thinking</AsciiLoader>);
    motion.see(true);
    motion.frame(0);
    motion.frame(80);
    expect(glyphs(container)).toBe("/");

    const environment = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
    environment.IS_REACT_ACT_ENVIRONMENT = false;
    try {
      motion.report(false);
      // Wait for the commit that writes the resting frame, one task at a time.
      for (let i = 0; i < 50 && glyphs(container) !== "|"; i++) {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      expect(glyphs(container)).toBe("|");
      // The next frame, before anything else runs: it must draw nothing.
      motion.run(160);
      expect(glyphs(container)).toBe("|");
      for (let i = 0; i < 5; i++) await new Promise((resolve) => setTimeout(resolve, 0));
      motion.run(240);
      expect(glyphs(container)).toBe("|");
      expect(motion.pending()).toBe(0);
    } finally {
      environment.IS_REACT_ACT_ENVIRONMENT = true;
    }
  });

  it("shares one frame request between every loader on the page", () => {
    const motion = stubMotion();
    render(
      <>
        <AsciiLoader>One</AsciiLoader>
        <AsciiLoader variant="wave">Two</AsciiLoader>
        <AsciiLoader variant="bar">Three</AsciiLoader>
      </>,
    );
    motion.see(true);
    expect(motion.pending()).toBe(1);
    motion.frame(0);
    expect(motion.pending()).toBe(1);
  });

  it("rolls the bar to a new value and then lets the clock go", () => {
    const motion = stubMotion();
    const { container, rerender } = render(
      <AsciiLoader variant="bar" value={10}>
        Batch
      </AsciiLoader>,
    );
    // At rest on its value, the bar lets the clock go after one step.
    motion.see(true);
    motion.frame(0);
    expect(motion.pending()).toBe(0);

    rerender(
      <AsciiLoader variant="bar" value={90}>
        Batch
      </AsciiLoader>,
    );
    // The value is announced at once; only the drawing rolls.
    expect(screen.getByRole("progressbar", { name: "Batch" }).getAttribute("aria-valuenow")).toBe(
      "90",
    );
    motion.frame(1000);
    expect(glyphs(container)).toBe("[#·········]  10%");
    motion.frame(1240);
    const midway = Number(/(\d+)%/.exec(glyphs(container)!)![1]);
    expect(midway).toBeGreaterThan(10);
    expect(midway).toBeLessThan(90);
    motion.frame(1600);
    expect(glyphs(container)).toBe("[#########·]  90%");
    motion.frame(1680);
    expect(motion.pending()).toBe(0);
  });
});
