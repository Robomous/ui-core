import * as React from "react";

type FocusHandler = ((event: Event) => void) | undefined;
type FocusCaptureHandler = ((event: React.FocusEvent<HTMLDivElement>) => void) | undefined;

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
 * caller's own `onCloseAutoFocus` prevented it or the element has left the page
 * (a menu item that unmounted), in which case Radix's default runs. The caller's
 * handlers still run first, so a call site that moves focus itself keeps doing so.
 */
function useReturnFocus(
  onOpenAutoFocus: FocusHandler,
  onCloseAutoFocus: FocusHandler,
  onFocusCapture: FocusCaptureHandler,
) {
  const opener = React.useRef<HTMLElement | null>(null);

  const remember = (candidate: EventTarget | null, content: EventTarget | null) => {
    if (opener.current || !(candidate instanceof HTMLElement)) return;
    if (candidate === document.body) return;
    if (content instanceof Node && content.contains(candidate)) return;
    opener.current = candidate;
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
      const target = opener.current;
      opener.current = null;
      if (event.defaultPrevented || !target?.isConnected) return;
      event.preventDefault();
      target.focus({ preventScroll: true });
    },
    [onCloseAutoFocus],
  );

  return {
    onFocusCapture: handleFocusCapture,
    onOpenAutoFocus: handleOpenAutoFocus,
    onCloseAutoFocus: handleCloseAutoFocus,
  };
}

export { useReturnFocus };
