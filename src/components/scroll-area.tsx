"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui";

import { useKeyboardScrollStop } from "@/hooks/use-keyboard-scroll-stop";

/**
 * A scroll region with a styled scrollbar. The viewport fades the edge that still has content
 * behind it (`fade`, vertical by default; `"x"` for a horizontal strip, `"none"` to keep hard
 * edges), and only once the content overflows. The focus ring sits on the root, because the fade's
 * mask would erase one drawn on the viewport.
 *
 * A keyboard can scroll it: while the content overflows and holds nothing Tab already reaches, the
 * viewport takes a tab stop of its own, and the arrow, Page and Home/End keys scroll it. Name it
 * with `aria-label` or `aria-labelledby`, which land on the viewport and make it a `region`.
 *
 * The viewport is the element that scrolls, and the root is not: `ref` and the rest of the props
 * (including `onScroll`, which never fires from the viewport) go to the root. To reach the
 * scroller, for scroll-to-bottom, infinite scroll or position logic, use `viewportRef` and
 * `onViewportScroll`.
 */
function ScrollArea({
  className,
  children,
  fade = "y",
  viewportRef: viewportRefProp,
  onViewportScroll,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.Root> & {
  /** Which axis fades at the edge that can still scroll. */
  fade?: "y" | "x" | "none";
  /**
   * A ref to the viewport, the element that actually scrolls (`scrollTop`, `scrollTo`,
   * `scrollIntoView` on a child). `ref` points at the root, which does not scroll.
   */
  viewportRef?: React.Ref<HTMLDivElement>;
  /**
   * Called when the viewport scrolls. `onScroll` on the root never fires, because scroll events do
   * not bubble from the viewport.
   */
  onViewportScroll?: React.UIEventHandler<HTMLDivElement>;
  /**
   * Names the scrolling region for assistive technology, and turns it into a `region`. Pass it
   * here rather than on a wrapper: the viewport is the element that takes focus. Name every
   * region whose content can overflow; without a name the viewport is focusable but announces
   * nothing about what it holds.
   */
  "aria-label"?: string;
  /** The id of the element that names the scrolling region. Use it instead of `aria-label`. */
  "aria-labelledby"?: string;
}) {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const needsStop = useKeyboardScrollStop(viewportRef);
  const setViewport = React.useCallback(
    (node: HTMLDivElement | null) => {
      viewportRef.current = node;
      if (typeof viewportRefProp === "function") viewportRefProp(node);
      else if (viewportRefProp) viewportRefProp.current = node;
    },
    [viewportRefProp],
  );
  const named = Boolean(ariaLabel || ariaLabelledby);

  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn(
        "relative transition-[color,box-shadow] has-[>[data-slot=scroll-area-viewport]:focus-visible]:focus-ring",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        ref={setViewport}
        onScroll={onViewportScroll}
        data-slot="scroll-area-viewport"
        role={named ? "region" : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        tabIndex={needsStop ? 0 : undefined}
        className={cn(
          "size-full rounded-[inherit] outline-none",
          fade === "y" && "supports-[animation-timeline:scroll()]:scroll-fade-y",
          fade === "x" && "supports-[animation-timeline:scroll()]:scroll-fade-x",
        )}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar> & {
  /** The edge the bar sits on: `vertical` scrolls up and down, `horizontal` scrolls sideways. */
  orientation?: "vertical" | "horizontal";
}) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-colors select-none data-horizontal:h-2.5 data-horizontal:flex-col data-horizontal:border-t data-horizontal:border-t-transparent data-vertical:h-full data-vertical:w-2.5 data-vertical:border-l data-vertical:border-l-transparent",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-[calc(var(--radius-mark)/2)] bg-border"
      />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  );
}

export { ScrollArea, ScrollBar };
