"use client";

import * as React from "react";

/** What Tab can land on inside a region. `[tabindex]` is filtered for `-1` below. */
const FOCUSABLE =
  'a[href],area[href],button,input:not([type="hidden"]),select,textarea,summary,iframe,[contenteditable]:not([contenteditable="false"]),[tabindex]';

/** Whether the element has room to scroll on an axis its own `overflow` lets the user scroll. */
function scrolls(element: HTMLElement) {
  const { overflowX, overflowY } = getComputedStyle(element);
  const user = /auto|scroll/;
  return (
    (user.test(overflowY) && element.scrollHeight > element.clientHeight + 1) ||
    (user.test(overflowX) && element.scrollWidth > element.clientWidth + 1)
  );
}

function hasTabbableContent(element: HTMLElement) {
  return Array.from(element.querySelectorAll<HTMLElement>(FOCUSABLE)).some(
    (child) => child.getAttribute("tabindex") !== "-1" && !child.matches(":disabled"),
  );
}

/**
 * Whether a scroll container overflows on an axis the user can scroll (`overflows`), and whether it
 * then needs a tab stop of its own, so a keyboard can scroll it (WCAG 2.1.1, axe
 * `scrollable-region-focusable`): `needsStop` is true while it overflows and holds nothing Tab
 * already reaches. Content that is focusable brings itself into view, so it needs no second stop.
 * Both are `false` until the first measurement, which keeps the server render and the first client
 * render identical.
 */
export function useScrollOverflow(ref: React.RefObject<HTMLElement | null>) {
  const [state, setState] = React.useState({ overflows: false, needsStop: false });

  React.useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const overflows = scrolls(element);
      const needsStop = overflows && !hasTabbableContent(element);
      setState((last) =>
        last.overflows === overflows && last.needsStop === needsStop
          ? last
          : { overflows, needsStop },
      );
    };
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    // Content that grows or shrinks moves scrollHeight and scrollWidth without resizing the
    // container, so the container's children are watched too.
    const watch = () => {
      resize?.disconnect();
      resize?.observe(element);
      for (const child of element.children) resize?.observe(child);
    };
    const mutations = new MutationObserver(() => {
      watch();
      measure();
    });
    mutations.observe(element, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "href", "tabindex"],
    });
    // Radix flips the viewport's `overflow` once its scrollbar mounts, which moves neither a size
    // nor a child. Only the container's own style is watched: the thumb restyles on every scroll.
    const overflow = new MutationObserver(measure);
    overflow.observe(element, { attributes: true, attributeFilter: ["style"] });

    watch();
    measure();
    return () => {
      resize?.disconnect();
      mutations.disconnect();
      overflow.disconnect();
    };
  }, [ref]);

  return state;
}

/** `useScrollOverflow`'s `needsStop` alone: whether the container needs a tab stop of its own. */
export function useKeyboardScrollStop(ref: React.RefObject<HTMLElement | null>) {
  return useScrollOverflow(ref).needsStop;
}
