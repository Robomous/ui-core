"use client";

import * as React from "react";

type FocusHandler = ((event: Event) => void) | undefined;
type FocusCaptureHandler = ((event: React.FocusEvent<HTMLDivElement>) => void) | undefined;

/**
 * Where focus goes when a dialog closes and nothing that opened it is left on the
 * page: an element held in a ref, or a function, called at close time once the
 * caller's state has settled, that returns one.
 */
type FallbackFocus =
  React.RefObject<HTMLElement | null> | (() => HTMLElement | null | undefined) | undefined;

function resolve(fallbackFocus: FallbackFocus): HTMLElement | null {
  const target = typeof fallbackFocus === "function" ? fallbackFocus() : fallbackFocus?.current;
  return target instanceof HTMLElement ? target : null;
}

/** The button that opened the menu this element sits in: Radix labels a menu by its trigger. */
function menuTriggerOf(element: HTMLElement): HTMLElement | null {
  const menu = element.closest('[role="menu"]');
  const id = menu?.getAttribute("aria-labelledby");
  const trigger = id ? document.getElementById(id) : null;
  return trigger instanceof HTMLElement ? trigger : null;
}

/**
 * Hands focus back to whatever held it when a Radix Dialog opened. Radix returns
 * focus only to a `DialogTrigger`, so a dialog opened from state (a button that
 * sets `open`, a confirmation after a request) left focus on `<body>` when it
 * closed (#64).
 *
 * The opener is the element focused just before focus entered the content: the
 * active element when Radix announces the open, or, when something inside took
 * focus first (an `autoFocus` field mounts before Radix's announcement), the
 * `relatedTarget` of that first focus. On close it is refocused, unless the
 * caller's own `onCloseAutoFocus` prevented it or the element has left the page.
 * The caller's handlers still run first, so a call site that moves focus itself
 * keeps doing so.
 *
 * A menu item that opens a dialog unmounts the moment it is chosen, so there is
 * nothing to refocus. The menu's own trigger is where the reader came from, and
 * Radix labels every menu by it (`aria-labelledby`), so it is remembered next to
 * the item and used when the item is gone (#140).
 *
 * A confirmed action can remove the opener and everything around it, such as the
 * row whose Revoke button opened the modal. Only the caller knows where the
 * reader's work goes on from there, so `fallbackFocus` names it, and it is tried
 * last: after the opener and after its menu's trigger (#145).
 */
function useReturnFocus(
  onOpenAutoFocus: FocusHandler,
  onCloseAutoFocus: FocusHandler,
  onFocusCapture: FocusCaptureHandler,
  fallbackFocus?: FallbackFocus,
) {
  const opener = React.useRef<HTMLElement | null>(null);
  // Where focus goes if the opener is gone by the time the dialog closes.
  const fallback = React.useRef<HTMLElement | null>(null);

  const remember = (candidate: EventTarget | null, content: EventTarget | null) => {
    if (opener.current || !(candidate instanceof HTMLElement)) return;
    if (candidate === document.body) return;
    if (content instanceof Node && content.contains(candidate)) return;
    opener.current = candidate;
    fallback.current = menuTriggerOf(candidate);
  };

  const handleFocusCapture = React.useCallback(
    (event: React.FocusEvent<HTMLDivElement>) => {
      remember(event.relatedTarget, event.currentTarget);
      onFocusCapture?.(event);
    },
    [onFocusCapture],
  );

  const handleOpenAutoFocus = React.useCallback(
    (event: Event) => {
      // Radix fires this before it moves focus in, so unless something inside
      // already took focus, the active element is the one that opened it.
      remember(document.activeElement, event.target);
      onOpenAutoFocus?.(event);
    },
    [onOpenAutoFocus],
  );

  const handleCloseAutoFocus = React.useCallback(
    (event: Event) => {
      onCloseAutoFocus?.(event);
      const remembered = [opener.current, fallback.current];
      opener.current = null;
      fallback.current = null;
      if (event.defaultPrevented) return;
      const target = remembered.find((element) => element?.isConnected) ?? resolve(fallbackFocus);
      if (!target?.isConnected) return;
      event.preventDefault();
      target.focus({ preventScroll: true });
    },
    [onCloseAutoFocus, fallbackFocus],
  );

  return {
    onFocusCapture: handleFocusCapture,
    onOpenAutoFocus: handleOpenAutoFocus,
    onCloseAutoFocus: handleCloseAutoFocus,
  };
}

export { useReturnFocus };
