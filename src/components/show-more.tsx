"use client";

import * as React from "react";
import { ChevronDownIcon } from "lucide-react";

import { cn } from "cn";
import { Button } from "./button.js";

/** Ease-out, shared with the other disclosures. */
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
/** A reader waits for an opening; on a close they are leaving, so it is quicker. */
const OPEN_MS = 280;
const CLOSE_MS = 200;
/** How much of the closed region the edge fade covers. Keep in step with the class below. */
const FADE_CLOSED = 60;
const ANIMATION_ID = "show-more-height";
const FOCUSABLE =
  'a[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [tabindex], [contenteditable]:not([contenteditable="false"])';
/** What ends a hold: the reader took the scroll into their own hands. */
const HOLD_ENDERS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

interface ShowMoreState {
  open: boolean;
  setOpen: (open: boolean) => void;
  contentId: string;
  /** The content reports an `id` of its own here, so the trigger points at it. */
  setCustomContentId: (id: string | undefined) => void;
  /** Whether the trigger sticks to the viewport and the page follows a collapse. */
  anchor: boolean;
  /** Whether the height is mid-animation, so the trigger and the fade hold until it lands. */
  moving: boolean;
  setMoving: (moving: boolean) => void;
  /** The trigger's row, which the content keeps in place on screen when it collapses. */
  triggerRef: React.RefObject<HTMLDivElement | null>;
  /** Where the trigger was on screen when the reader pressed it, read before the state changes. */
  holdTop: React.RefObject<number | null>;
}

const ShowMoreContext = React.createContext<ShowMoreState | null>(null);

function useShowMore(part: string): ShowMoreState {
  const context = React.useContext(ShowMoreContext);
  if (!context) throw new Error(`${part} must be used within <ShowMore>.`);
  return context;
}

/** Puts back the `tabindex` an element had before it left the tab order. */
function restore(node: Element, previous: string | null) {
  if (previous === null) node.removeAttribute("tabindex");
  else node.setAttribute("tabindex", previous);
}

function prefersReducedMotion() {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** The height the region has with `maxHeight` set to `value`, without a frame painted at it. */
function heightAt(el: HTMLElement, value: string) {
  const previous = el.style.maxHeight;
  el.style.maxHeight = value;
  const height = el.getBoundingClientRect().height;
  el.style.maxHeight = previous;
  return height;
}

/** The nearest ancestor that scrolls vertically, or `null` for the page. */
function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let node = el.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (/(auto|scroll|overlay)/.test(overflowY) && node.scrollHeight > node.clientHeight) {
      return node;
    }
  }
  return null;
}

/**
 * Scrollers with a hold on them, and the `overflow-anchor` each had before the first. Two holds on
 * the same scroller, from two regions closing at once, restore it only when the last one ends.
 */
const anchorHolds = new WeakMap<HTMLElement, { count: number; previous: string }>();

function lockAnchoring(el: HTMLElement) {
  const hold = anchorHolds.get(el) ?? { count: 0, previous: el.style.overflowAnchor };
  hold.count++;
  anchorHolds.set(el, hold);
  el.style.overflowAnchor = "none";
}

function unlockAnchoring(el: HTMLElement) {
  const hold = anchorHolds.get(el);
  if (!hold || --hold.count > 0) return;
  anchorHolds.delete(el);
  el.style.overflowAnchor = hold.previous;
}

/**
 * Pins the control to its place on screen while the region changes height. The browser's own scroll
 * anchoring is off meanwhile, so the two do not both correct the same frame. `requestAnimationFrame`
 * runs after the animation's value for the frame is applied and before it paints, so the correction
 * lands in the frame whose height it corrects. A wheel, touch, pointer press or key press from the
 * reader ends it.
 */
function startHold(content: HTMLElement, trigger: HTMLElement, top: number) {
  const scroller = scrollParent(content);
  const anchored = scroller ?? document.documentElement;
  lockAnchoring(anchored);
  let frame = 0;
  let ended = false;
  const correct = () => {
    const delta = trigger.getBoundingClientRect().top - top;
    // `instant` because a page with `scroll-behavior: smooth` would otherwise animate the
    // correction, a frame behind the height it corrects.
    if (Math.abs(delta) >= 0.5) (scroller ?? window).scrollBy({ top: delta, behavior: "instant" });
  };
  const loop = () => {
    correct();
    frame = requestAnimationFrame(loop);
  };
  const cancel = () => {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(frame);
    unlockAnchoring(anchored);
    for (const name of HOLD_ENDERS) window.removeEventListener(name, cancel);
  };
  for (const name of HOLD_ENDERS) window.addEventListener(name, cancel, { passive: true });
  frame = requestAnimationFrame(loop);
  return {
    cancel,
    settle() {
      correct();
      cancel();
    },
  };
}

/**
 * A long region shown in part, with one control to reveal the rest. The
 * content keeps its place in the document while collapsed — clipped, not
 * removed — so find-in-page and a screen reader still reach it. It opens and
 * closes by animating its height, and while it is open the control sticks to
 * the bottom of the viewport, so it is in reach from anywhere in the text.
 */
function ShowMore({
  className,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  anchor = true,
  ...props
}: React.ComponentProps<"div"> & {
  /** Whether the rest is shown, to control it. Pair it with `onOpenChange`. */
  open?: boolean;
  /** Whether the rest starts shown, when not controlled. */
  defaultOpen?: boolean;
  /** Runs with the new state when the reader presses the control. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Keeps the reader where they are. While the rest is shown, the control sticks to the bottom of
   * the viewport, and closing scrolls the page along with the collapse so the control stays under
   * the pointer. Turn it off where the control must not stick, such as inside a region that
   * scrolls under a fixed footer, or where the page must not be scrolled for the reader.
   *
   * The wash behind the sticky control is the page's colour. On another surface, such as a Card, a
   * Popover or a Sheet, set `--show-more-surface` on `ShowMore` to that surface's role, for
   * example `className="[--show-more-surface:var(--card)]"`.
   */
  anchor?: boolean;
}) {
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  const generatedId = React.useId();
  const [customContentId, setCustomContentId] = React.useState<string>();
  const [moving, setMoving] = React.useState(false);
  const triggerRef = React.useRef<HTMLDivElement>(null);
  const holdTop = React.useRef<number | null>(null);
  const contentId = customContentId ?? generatedId;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOpenState(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const state = React.useMemo(
    () => ({
      open,
      setOpen,
      contentId,
      setCustomContentId,
      anchor,
      moving,
      setMoving,
      triggerRef,
      holdTop,
    }),
    [open, setOpen, contentId, anchor, moving],
  );

  return (
    <ShowMoreContext.Provider value={state}>
      <div
        data-slot="show-more"
        data-state={open ? "open" : "closed"}
        className={cn("flex flex-col gap-3", className)}
        {...props}
      />
    </ShowMoreContext.Provider>
  );
}

/**
 * The region. Collapsed, it stops at `collapsedHeight` and fades out over its
 * last lines, which says "this continues" without a word. Opening and closing
 * animate the height and the fade together, and a press halfway turns the
 * motion around from where it is. What lies below the fold is out of the tab
 * order while collapsed (`tabindex="-1"`), though it stays in the document and
 * in the accessibility tree.
 */
function ShowMoreContent({
  className,
  collapsedHeight = "8rem",
  style,
  id,
  ref,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** Any CSS length. */
  collapsedHeight?: string;
}) {
  const { open, contentId, setCustomContentId, anchor, moving, setMoving, triggerRef, holdTop } =
    useShowMore("ShowMoreContent");
  const element = React.useRef<HTMLDivElement | null>(null);
  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      element.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const previousOpen = React.useRef(open);
  const ongoing = React.useRef<{ cancel: () => void } | null>(null);

  // A caller's `id` is kept, and the trigger's `aria-controls` follows it.
  React.useLayoutEffect(() => {
    if (id === undefined) return;
    setCustomContentId(id);
    return () => setCustomContentId(undefined);
  }, [id, setCustomContentId]);

  // The height and the fade animate from wherever they are, so a second press turns the motion
  // around mid-flight. The closed state clamps with `max-height`, and the animation runs on
  // `height` with that clamp lifted, so there is no frame at the wrong height.
  React.useLayoutEffect(() => {
    const el = element.current;
    if (!el || previousOpen.current === open) return;
    previousOpen.current = open;

    const running = el.getAnimations?.().find((animation) => animation.id === ANIMATION_ID);
    // Read before the running animation is cancelled: a box mid-flight reports its animated height.
    const flightHeight = running ? el.getBoundingClientRect().height : null;
    const flightFade = running
      ? parseFloat(getComputedStyle(el).getPropertyValue("--show-more-fade"))
      : null;
    running?.cancel();
    ongoing.current?.cancel();
    ongoing.current = null;

    const closedHeight = heightAt(el, "var(--collapsed)");
    const fullHeight = heightAt(el, "none");
    const from = flightHeight ?? (open ? closedHeight : fullHeight);
    const to = open ? fullHeight : closedHeight;
    const fadeFrom = flightFade ?? (open ? FADE_CLOSED : 0);
    const fadeTo = open ? 0 : FADE_CLOSED;

    const trigger = triggerRef.current;
    const top = holdTop.current;
    holdTop.current = null;
    // Keeps the control where the reader pressed it while the page shrinks under it.
    const hold = anchor && !open && trigger && top !== null ? startHold(el, trigger, top) : null;

    if (typeof el.animate !== "function" || prefersReducedMotion() || Math.abs(from - to) < 1) {
      hold?.settle();
      setMoving(false);
      return;
    }

    const animation = el.animate(
      [
        { height: `${from}px`, "--show-more-fade": `${fadeFrom}%` },
        { height: `${to}px`, "--show-more-fade": `${fadeTo}%` },
      ],
      {
        // The shorter the trip, the shorter the time: a turn 30% of the way in is not a full close.
        duration: (open ? OPEN_MS : CLOSE_MS) * Math.min(1, 0.45 + Math.abs(to - from) / 600),
        easing: EASE_OUT,
      },
    );
    animation.id = ANIMATION_ID;
    // The class's `max-height` would clamp the height being animated, so it is lifted while the
    // animation runs. Height is what animates because WebKit did not draw an animated
    // `max-height` here: a close was one jump.
    el.style.maxHeight = "none";
    setMoving(true);
    const current = {
      cancel() {
        animation.onfinish = null;
        el.style.maxHeight = "";
        hold?.cancel();
      },
    };
    ongoing.current = current;
    animation.onfinish = () => {
      if (ongoing.current !== current) return;
      ongoing.current = null;
      el.style.maxHeight = "";
      hold?.settle();
      setMoving(false);
    };
  }, [open, anchor, setMoving, triggerRef, holdTop]);

  React.useEffect(
    () => () => {
      ongoing.current?.cancel();
      element.current?.getAnimations?.().forEach((animation) => {
        if (animation.id === ANIMATION_ID) animation.cancel();
      });
    },
    [],
  );

  // What the fold hides cannot take focus: a link below it would scroll the clip to somewhere
  // the reader cannot see. Elements that start below the visible box leave the tab order while
  // collapsed (`tabindex="-1"`, never `inert`, which would also hide their text from a screen
  // reader and from find-in-page), and the box is measured as it shrinks and as the text reflows.
  React.useEffect(() => {
    const el = element.current;
    if (!el || open) return;
    // Each element taken out of the tab order, with the `tabindex` it had before.
    const hidden = new Map<Element, string | null>();
    const sync = () => {
      const box = el.getBoundingClientRect();
      if (box.height === 0) return;
      for (const node of el.querySelectorAll(FOCUSABLE)) {
        const below = node.getBoundingClientRect().top >= box.bottom - 0.5;
        if (below && !hidden.has(node)) {
          const previous = node.getAttribute("tabindex");
          if (previous === "-1") continue;
          hidden.set(node, previous);
          node.setAttribute("tabindex", "-1");
        } else if (!below && hidden.has(node)) {
          restore(node, hidden.get(node) ?? null);
          hidden.delete(node);
        }
      }
    };
    sync();
    const resize = typeof ResizeObserver === "function" ? new ResizeObserver(sync) : null;
    resize?.observe(el);
    // The clamp keeps the box the same size when the text changes, so what is added or edited
    // inside is watched for itself, and the effect does not depend on the parent's render.
    const mutation = typeof MutationObserver === "function" ? new MutationObserver(sync) : null;
    mutation?.observe(el, { childList: true, subtree: true, characterData: true });
    return () => {
      resize?.disconnect();
      mutation?.disconnect();
      hidden.forEach((previous, node) => restore(node, previous));
    };
  }, [open, collapsedHeight]);

  return (
    <div
      ref={setRefs}
      id={id ?? contentId}
      data-slot="show-more-content"
      data-state={open ? "open" : "closed"}
      data-moving={moving ? "" : undefined}
      className={cn(
        "[--show-more-fade:0%] data-closed:[--show-more-fade:60%] data-closed:max-h-(--collapsed) data-closed:overflow-hidden data-closed:show-more-fade data-moving:overflow-hidden data-moving:show-more-fade",
        // The sticky control covers the bottom of the viewport while the rest is shown, and the
        // browser scrolls a focused element to that edge: keep it clear of the band (24px of
        // button and 24px of wash).
        anchor && "data-open:**:scroll-mb-14",
        className,
      )}
      style={{ "--collapsed": collapsedHeight, ...style } as React.CSSProperties}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * The control: a small pill on a hairline that runs the width of the region,
 * so it reads as a fold in the content rather than one more button in it.
 * While the rest is shown it sticks to the bottom of the viewport.
 */
function ShowMoreTrigger({
  className,
  moreLabel = "Show more",
  lessLabel = "Show less",
  onClick,
  ...props
}: Omit<React.ComponentProps<"button">, "children"> & {
  /** The control's label while the rest is hidden. */
  moreLabel?: React.ReactNode;
  /** The control's label while the rest is shown. */
  lessLabel?: React.ReactNode;
}) {
  const { open, setOpen, contentId, anchor, moving, triggerRef, holdTop } =
    useShowMore("ShowMoreTrigger");
  return (
    <div
      ref={triggerRef}
      data-slot="show-more-trigger"
      data-anchored={anchor && (open || moving) ? "" : undefined}
      className="flex items-center gap-3 before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border data-anchored:sticky data-anchored:bottom-0 data-anchored:z-1 data-anchored:-my-3 data-anchored:show-more-band data-anchored:py-3"
    >
      <Button
        variant="outline"
        size="sm"
        aria-expanded={open}
        aria-controls={contentId}
        className={cn("rounded-full pr-2 pl-3 aria-expanded:bg-transparent", className)}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          // Where the control is now, for the content to hold it there. Dropped after the commit,
          // so a controlled parent that refuses the change does not leave it for the next one.
          holdTop.current = triggerRef.current?.getBoundingClientRect().top ?? null;
          requestAnimationFrame(() => {
            holdTop.current = null;
          });
          setOpen(!open);
        }}
        {...props}
      >
        {open ? lessLabel : moreLabel}
        <ChevronDownIcon
          data-icon="inline-end"
          className="transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] group-aria-expanded/button:rotate-180"
        />
      </Button>
    </div>
  );
}

export { ShowMore, ShowMoreContent, ShowMoreTrigger };
