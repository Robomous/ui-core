/**
 * Progress with a caption, named stages, the three types and the spring (#241). The bare bar of
 * 0.6 and the normalisation of `value` and `max` are held in `structure.test.tsx` and
 * `components.test.tsx`; this file holds what the caption and the stages add.
 */
import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Progress } from "../../src/components/progress";

const STAGES = ["Capture", "Detection", "Review", "Report"];

const stages = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-slot="progress-stage"]')).map(
    (item) => item.dataset.state,
  );
const shownPercent = () =>
  document.querySelector('[data-slot="progress-value"]')?.textContent?.replace(/\s/g, "");

describe("Progress with a label", () => {
  it("is named by its caption and shows the overall percent in the header", () => {
    render(<Progress value={42} label="Import" />);
    const bar = screen.getByRole("progressbar", { name: "Import" });
    expect(bar.getAttribute("aria-valuenow")).toBe("42");
    expect(shownPercent()).toBe("42%Preparing");
    // The figure is drawn for the eye; the progressbar's value is what is announced.
    expect(
      document.querySelector('[data-slot="progress-value"]')?.getAttribute("aria-hidden"),
    ).toBe("true");
  });

  it("lets an aria-label the caller passes win over the caption", () => {
    render(<Progress value={10} label="Import" aria-label="Importing frames" />);
    expect(screen.getByRole("progressbar", { name: "Importing frames" })).toBeTruthy();
  });

  it("fills by the share of max and counts in percent", () => {
    render(<Progress value={3} max={12} label="Batches" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe("25%");
    expect(shownPercent()?.startsWith("25%")).toBe(true);
  });
});

describe("Progress with stages", () => {
  it("marks each stage done, current or pending from the value", () => {
    const { rerender } = render(<Progress value={30} label="Batch" stages={STAGES} />);
    expect(stages()).toEqual(["done", "current", "pending", "pending"]);
    rerender(<Progress value={100} label="Batch" stages={STAGES} />);
    expect(stages()).toEqual(["done", "done", "done", "done"]);
    rerender(<Progress value={0} label="Batch" stages={STAGES} />);
    expect(stages()).toEqual(["pending", "pending", "pending", "pending"]);
  });

  it("shows the current stage's own percent", () => {
    render(<Progress value={30} label="Batch" stages={STAGES} />);
    const current = document.querySelectorAll('[data-slot="progress-stage"]')[1]!;
    expect(current.textContent).toContain("Detection");
    expect(current.textContent).toContain("20%");
  });

  it("draws one cell per stage on segments, and ten unnamed cells without stages", () => {
    const { rerender } = render(
      <Progress type="segments" value={50} label="Batch" stages={STAGES} />,
    );
    const cells = () => document.querySelectorAll('[data-slot="progress-track"]').length;
    expect(cells()).toBe(4);
    expect(stages()).toEqual(["done", "done", "pending", "pending"]);
    rerender(<Progress type="segments" value={50} aria-label="Batch" />);
    expect(cells()).toBe(10);
    expect(screen.getByRole("progressbar", { name: "Batch" }).getAttribute("aria-valuenow")).toBe(
      "50",
    );
  });

  it("is indeterminate with no value: no aria-valuenow, a word in place of the percent, no stage lit", () => {
    const { rerender } = render(<Progress value={60} label="Batch" stages={STAGES} />);
    rerender(<Progress value={null} label="Batch" stages={STAGES} />);
    const bar = screen.getByRole("progressbar", { name: "Batch" });
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
    expect(bar.getAttribute("data-state")).toBe("indeterminate");
    expect(stages()).toEqual(["pending", "pending", "pending", "pending"]);
  });

  it("takes the indeterminate word as a prop", () => {
    render(<Progress label="Batch" indeterminateLabel="Preparando" />);
    expect(shownPercent()).toContain("Preparando");
  });
});

describe("Progress announcements", () => {
  it("speaks politely, outside the progressbar, only when the stage changes", () => {
    const { rerender } = render(<Progress value={30} label="Batch" stages={STAGES} announce />);
    const status = screen.getByRole("status");
    expect(screen.getByRole("progressbar").contains(status)).toBe(false);
    expect(status.textContent).toBe("Batch: Detection, stage 2 of 4");
    rerender(<Progress value={45} label="Batch" stages={STAGES} announce />);
    expect(status.textContent).toBe("Batch: Detection, stage 2 of 4");
    rerender(<Progress value={55} label="Batch" stages={STAGES} announce />);
    expect(status.textContent).toBe("Batch: Review, stage 3 of 4");
    rerender(<Progress value={100} label="Batch" stages={STAGES} announce />);
    expect(status.textContent).toBe("Batch: complete");
  });

  it("says nothing while indeterminate, and nothing at all unless asked", () => {
    const { rerender } = render(<Progress label="Batch" stages={STAGES} announce />);
    expect(screen.getByRole("status").textContent).toBe("");
    rerender(<Progress value={50} label="Batch" stages={STAGES} />);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("takes its words from announcementLabel", () => {
    render(
      <Progress
        value={30}
        label="Lote"
        stages={STAGES}
        announce
        announcementLabel={({ name, stage, index, count, complete }) =>
          complete ? `${name}: completado` : `${name}: ${stage}, etapa ${index + 1} de ${count}`
        }
      />,
    );
    expect(screen.getByRole("status").textContent).toBe("Lote: Detection, etapa 2 de 4");
  });
});

describe("Progress as a circle", () => {
  it("draws a ring with the caption and the percent beside it", () => {
    render(<Progress type="circle" value={25} label="Sync" />);
    expect(screen.getByRole("progressbar", { name: "Sync" }).getAttribute("aria-valuenow")).toBe(
      "25",
    );
    expect(document.querySelector('[data-slot="progress-ring"]')).not.toBeNull();
    expect(shownPercent()?.startsWith("25%")).toBe(true);
  });
});

describe("Progress motion", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  function withMotion() {
    vi.stubGlobal("matchMedia", (query: string) => ({
      media: query,
      matches: false,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }));
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "setTimeout"] });
  }

  const drawn = () => {
    const transform = document.querySelector<HTMLElement>('[data-slot="progress-indicator"]')!.style
      .transform;
    return 100 - Number(/translateX\(-?([\d.]+)%\)/.exec(transform)![1]);
  };

  it("catches up with a burst of values within 250ms, without overshooting", () => {
    withMotion();
    const { rerender } = render(<Progress value={0} label="Sync" />);
    // Six values in 250ms, the way a sync reports when it catches up after a stall.
    const burst = [6, 11, 19, 24, 33, 41];
    const seen: number[] = [];
    for (const value of burst) {
      rerender(<Progress value={value} label="Sync" />);
      for (let t = 0; t < 50; t += 10) {
        act(() => vi.advanceTimersByTime(10));
        seen.push(drawn());
      }
    }
    act(() => vi.advanceTimersByTime(250));
    expect(Math.round(drawn())).toBe(41);
    expect(shownPercent()?.startsWith("41%")).toBe(true);
    act(() => vi.advanceTimersByTime(500));
    expect(drawn()).toBe(41);
    // A spring that keeps its velocity never runs backwards and never passes the last target.
    for (let i = 1; i < seen.length; i++) expect(seen[i]!).toBeGreaterThanOrEqual(seen[i - 1]!);
    expect(Math.max(...seen)).toBeLessThanOrEqual(41);
  });

  it("moves through intermediate frames rather than jumping", () => {
    withMotion();
    const { rerender } = render(<Progress value={0} label="Sync" />);
    rerender(<Progress value={80} label="Sync" />);
    act(() => vi.advanceTimersByTime(32));
    const midway = drawn();
    expect(midway).toBeGreaterThan(0);
    expect(midway).toBeLessThan(80);
    act(() => vi.advanceTimersByTime(400));
    expect(drawn()).toBe(80);
  });

  it("draws the value at once under reduced motion", () => {
    // The setup's matchMedia answers the reduced-motion query with a match.
    const { rerender } = render(<Progress value={0} label="Sync" />);
    rerender(<Progress value={80} label="Sync" />);
    expect(drawn()).toBe(80);
  });
});

describe("Progress structure changes", () => {
  it("draws the current value into parts mounted after the first render", () => {
    const { rerender } = render(<Progress value={10} label="Sync" />);
    rerender(<Progress value={60} label="Sync" />);
    rerender(<Progress type="segments" value={60} label="Sync" stages={STAGES} />);
    expect(stages()).toEqual(["done", "done", "current", "pending"]);
    expect(shownPercent()?.startsWith("60%")).toBe(true);
    rerender(<Progress type="circle" value={60} label="Sync" />);
    const arc = document.querySelector<SVGElement>(
      '[data-slot="progress-ring"] [data-slot="progress-indicator"]',
    )!;
    expect(Number(arc.style.strokeDashoffset)).toBeCloseTo(2 * Math.PI * 8 * 0.4, 3);
  });

  it("speaks no stages for a circle, which draws none", () => {
    render(<Progress type="circle" value={30} label="Sync" stages={STAGES} announce />);
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("is indeterminate as a circle: no aria-valuenow, a word in place of the percent", () => {
    render(<Progress type="circle" value={null} label="Sync" />);
    const bar = screen.getByRole("progressbar", { name: "Sync" });
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
    expect(shownPercent()).toContain("Preparing");
  });

  it("falls back to the bare, unnamed-by-caption bar for an empty label", () => {
    render(<Progress value={40} label="" aria-label="Upload" />);
    const bar = screen.getByRole("progressbar", { name: "Upload" });
    expect(bar.hasAttribute("aria-labelledby")).toBe(false);
    expect(document.querySelector('[data-slot="progress-header"]')).toBeNull();
  });

  it("renders on the server with the value drawn", () => {
    const html = renderToString(<Progress value={40} label="Upload" stages={STAGES} />);
    expect(html).toContain('aria-valuenow="40"');
    expect(html).toContain("translateX(-60%)");
  });
});

describe("Progress refs", () => {
  it("hands its ref to the progressbar when it has a caption", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Progress ref={ref} value={5} label="Import" />);
    expect(ref.current).toBe(screen.getByRole("progressbar"));
  });
});
