/**
 * ScrollArea's way into the viewport. The viewport is the element that scrolls, and scroll events
 * do not bubble, so `onScroll` and `ref` on the root cannot serve scroll-to-bottom, infinite scroll
 * or position logic: `viewportRef` and `onViewportScroll` do.
 */

import type * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ScrollArea } from "../../src/components/scroll-area";

describe("ScrollArea viewport access", () => {
  it("hands the scrolling element to viewportRef, and keeps ref on the root", () => {
    const viewportRef = { current: null as HTMLDivElement | null };
    const ref = { current: null as HTMLDivElement | null };
    render(
      <ScrollArea ref={ref} viewportRef={viewportRef} aria-label="Log">
        <p>Entries</p>
      </ScrollArea>,
    );
    const viewport = screen.getByRole("region", { name: "Log" });
    expect(viewportRef.current).toBe(viewport);
    expect(ref.current).not.toBe(viewport);
    expect(ref.current?.getAttribute("data-slot")).toBe("scroll-area");
    expect(ref.current?.contains(viewport)).toBe(true);
  });

  it("accepts a callback ref, called with the element and then null on unmount", () => {
    const viewportRef = vi.fn();
    const { unmount } = render(
      <ScrollArea viewportRef={viewportRef} aria-label="Log">
        <p>Entries</p>
      </ScrollArea>,
    );
    expect(viewportRef).toHaveBeenLastCalledWith(screen.getByRole("region", { name: "Log" }));
    unmount();
    expect(viewportRef).toHaveBeenLastCalledWith(null);
  });

  it("lets the caller scroll to the bottom through viewportRef", () => {
    const viewportRef = { current: null as HTMLDivElement | null };
    render(
      <ScrollArea viewportRef={viewportRef} aria-label="Log">
        <p>Entries</p>
      </ScrollArea>,
    );
    const viewport = viewportRef.current!;
    Object.defineProperty(viewport, "scrollHeight", { configurable: true, value: 900 });
    viewport.scrollTop = viewport.scrollHeight;
    expect(viewport.scrollTop).toBe(900);
  });

  it("calls onViewportScroll when the viewport scrolls, with the viewport as the target", () => {
    let target: EventTarget | null = null;
    const onViewportScroll = vi.fn((event: React.UIEvent) => {
      target = event.currentTarget;
    });
    render(
      <ScrollArea onViewportScroll={onViewportScroll} aria-label="Log">
        <p>Entries</p>
      </ScrollArea>,
    );
    const viewport = screen.getByRole("region", { name: "Log" });
    fireEvent.scroll(viewport);
    expect(onViewportScroll).toHaveBeenCalledTimes(1);
    expect(target).toBe(viewport);
  });

  it("is optional: a ScrollArea without either prop still renders and scrolls", () => {
    render(
      <ScrollArea aria-label="Log">
        <p>Entries</p>
      </ScrollArea>,
    );
    expect(() => fireEvent.scroll(screen.getByRole("region", { name: "Log" }))).not.toThrow();
  });
});
