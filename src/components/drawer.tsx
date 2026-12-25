"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Drawer as DrawerPrimitive } from "vaul";

import { useReturnFocus } from "../hooks/use-return-focus.js";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group.js";

type SnapPoint = number | string;

/** The sizes a drawer settles at, and the one it is at, shared with its parts. */
type DrawerSnapContextValue = {
  snapPoints: SnapPoint[];
  /** The index of the active snap point in `snapPoints`. */
  activeIndex: number;
  setActiveSnapPoint: (snapPoint: SnapPoint | null) => void;
};

const DrawerSnapContext = React.createContext<DrawerSnapContextValue | null>(null);

/** The variant of the nearest `DrawerContent`, so its header can lay itself out to match. */
const DrawerVariantContext = React.createContext<"default" | "sheet">("default");

/** The snap points of the nearest drawer, or `null` when it has none. */
function useDrawerSnap() {
  return React.useContext(DrawerSnapContext);
}

/**
 * A panel that slides in from an edge and can be dragged shut, on vaul.
 *
 * Opening it moves focus to the first focusable control inside the content, or to the content
 * itself when it has none, as a Dialog and a Sheet do. vaul leaves this off; here it is on.
 * The root renders no element: it holds the open state of the drawer and, when it has
 * `snapPoints`, the size it is at.
 * @virtual
 */
function Drawer({
  autoFocus = true,
  snapPoints,
  fadeFromIndex,
  activeSnapPoint: activeSnapPointProp,
  setActiveSnapPoint: setActiveSnapPointProp,
  snapToSequentialPoint = false,
  open,
  onOpenChange,
  ...props
}: Omit<
  React.ComponentProps<typeof DrawerPrimitive.Root>,
  | "snapPoints"
  | "fadeFromIndex"
  | "activeSnapPoint"
  | "setActiveSnapPoint"
  | "snapToSequentialPoint"
> & {
  /**
   * Whether opening the drawer moves focus into it. Pass `false` for a drawer whose first field
   * would raise an unwanted on-screen keyboard on a phone; focus then stays on the trigger.
   * @default true
   */
  autoFocus?: boolean;
  /**
   * The sizes a bottom sheet settles at, smallest first. A number is a fraction of the window's
   * height (`0.5`, `1`); a string is pixels (`"220px"`), measured as vaul does: from the bottom of
   * the window as if the content filled it, so a sheet that stops short of the top shows that
   * much less. Use with `DrawerContent variant="sheet"`.
   */
  snapPoints?: SnapPoint[];
  /**
   * The index in `snapPoints` from which the overlay dims the page. Below it the page behind the
   * sheet stays clear.
   * @default the last snap point
   */
  fadeFromIndex?: number;
  /**
   * The snap point the sheet is at, for a controlled size. Leave it out and the drawer keeps the
   * size itself, opening at the first snap point every time.
   */
  activeSnapPoint?: SnapPoint | null;
  /** Called with the snap point the reader moved the sheet to, by drag or by `DrawerSizeControl`. */
  setActiveSnapPoint?: (snapPoint: SnapPoint | null) => void;
  /**
   * Moves one snap point per flick, however fast, so a hard flick down from the largest size
   * lands on the next one rather than closing the sheet.
   * @default false
   */
  snapToSequentialPoint?: boolean;
}) {
  const controlled = activeSnapPointProp !== undefined;
  const first = snapPoints?.[0] ?? null;
  const [uncontrolled, setUncontrolled] = React.useState<SnapPoint | null>(first);
  const activeSnapPoint = controlled ? activeSnapPointProp : uncontrolled;

  const setActiveSnapPoint = React.useCallback(
    (snapPoint: SnapPoint | null) => {
      if (!controlled) setUncontrolled(snapPoint);
      setActiveSnapPointProp?.(snapPoint);
    },
    [controlled, setActiveSnapPointProp],
  );

  // An uncontrolled sheet opens at its first snap point every time. It is reset as it opens, not
  // as it closes: a size changed mid-exit would move the sheet while it leaves.
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open && !controlled) setUncontrolled(first);
  }
  const handleOpenChange = (next: boolean) => {
    if (next && !controlled && open === undefined) setUncontrolled(first);
    onOpenChange?.(next);
  };

  const snap = React.useMemo<DrawerSnapContextValue | null>(
    () =>
      snapPoints?.length
        ? {
            snapPoints,
            activeIndex: Math.max(0, snapPoints.indexOf(activeSnapPoint ?? first ?? "")),
            setActiveSnapPoint,
          }
        : null,
    [snapPoints, activeSnapPoint, first, setActiveSnapPoint],
  );

  // vaul types `fadeFromIndex` as allowed only beside `snapPoints`.
  const snapProps = snapPoints?.length
    ? {
        snapPoints,
        fadeFromIndex: fadeFromIndex ?? snapPoints.length - 1,
        activeSnapPoint,
        setActiveSnapPoint,
        snapToSequentialPoint,
      }
    : {};

  return (
    <DrawerSnapContext.Provider value={snap}>
      <DrawerPrimitive.Root
        data-slot="drawer"
        autoFocus={autoFocus}
        open={open}
        onOpenChange={handleOpenChange}
        {...props}
        {...snapProps}
      />
    </DrawerSnapContext.Provider>
  );
}

function DrawerTrigger({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

/**
 * Moves the drawer's overlay and content to the end of the body.
 * @virtual
 */
function DrawerPortal({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />;
}

function DrawerClose({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-overlay supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className,
      )}
      {...props}
    />
  );
}

const drawerContentVariants = cva(
  "group/drawer-content fixed z-50 flex flex-col text-xs/relaxed text-popover-foreground",
  {
    variants: {
      variant: {
        default:
          "h-auto bg-transparent p-2 before:absolute before:inset-2 before:-z-10 before:rounded-overlay before:border before:border-border before:bg-popover data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80dvh] data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80dvh] data-[vaul-drawer-direction=left]:sm:max-w-sm data-[vaul-drawer-direction=right]:sm:max-w-sm",
        // A bottom sheet: as tall as the window less a 4rem gap under the status bar, so at its
        // largest size the page still shows above it. Snap points decide how much of it is up.
        sheet:
          "inset-x-0 bottom-0 mx-auto h-[calc(100dvh-4rem)] w-full max-w-120 rounded-t-overlay border border-b-0 border-border bg-popover shadow-lg outline-none",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function DrawerContent({
  className,
  children,
  variant = "default",
  onOpenAutoFocus,
  onCloseAutoFocus,
  onFocusCapture,
  fallbackFocus,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content> & {
  /**
   * `default` is a panel sized by its content from any edge, whose body scrolls and opts out of
   * the drag. `sheet` is a bottom sheet for a drawer with `snapPoints`: as tall as the window
   * less a 4rem gap, it rises to each snap point, drags from anywhere that is not scrolling,
   * and holds `DrawerSizeControl` and `DrawerSheetBody` directly.
   * @default "default"
   */
  variant?: "default" | "sheet";
  /**
   * Where focus goes on close when the element that opened the drawer has left the page. A
   * ref, or a function called at close time that returns the element. Used only then: while
   * the opener is still there, focus goes back to it.
   */
  fallbackFocus?: React.RefObject<HTMLElement | null> | (() => HTMLElement | null | undefined);
}) {
  // vaul hands focus back only to a `DrawerTrigger`: a drawer opened from state left it on
  // <body> when it closed. Focus goes back to whatever opened it, as for a Dialog or a Sheet.
  const returnFocus = useReturnFocus(
    onOpenAutoFocus,
    onCloseAutoFocus,
    onFocusCapture,
    fallbackFocus,
  );
  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        data-variant={variant}
        className={cn(drawerContentVariants({ variant }), className)}
        {...props}
        {...returnFocus}
      >
        <DrawerVariantContext.Provider value={variant ?? "default"}>
          {variant === "sheet" ? (
            <>
              <div
                aria-hidden
                data-slot="drawer-handle"
                className="mx-auto mt-2 mb-1.5 h-1.25 w-9 shrink-0 rounded-[calc(var(--radius-mark)/2)] bg-muted-foreground/35"
              />
              {children}
            </>
          ) : (
            <>
              <div
                aria-hidden
                data-slot="drawer-handle"
                className="mx-auto mt-4 hidden h-1.5 w-[100px] shrink-0 rounded-[calc(var(--radius-mark)/2)] bg-muted group-data-[vaul-drawer-direction=bottom]/drawer-content:block"
              />
              {/* The scroller sits inside the content, not on it: the surface drawn by the
                content's ::before must stay put while the body scrolls. vaul drags a
                left or right drawer from anywhere, so the scroller opts out of it. */}
              <div
                data-slot="drawer-body"
                data-vaul-no-drag
                className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
              >
                {children}
              </div>
            </>
          )}
        </DrawerVariantContext.Provider>
      </DrawerPrimitive.Content>
    </DrawerPortal>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  // A sheet's header sits under its grip and reads from the start, like the body under it.
  const sheet = React.useContext(DrawerVariantContext) === "sheet";
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        sheet
          ? "flex flex-col gap-1 px-4 pt-1 pb-3"
          : "flex flex-col gap-1 p-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:text-left",
        className,
      )}
      {...props}
    />
  );
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  );
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("font-heading text-sm font-medium text-foreground", className)}
      {...props}
    />
  );
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-xs/relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}

/**
 * Moves a bottom sheet between its snap points without dragging it: one toggle per size, so a
 * keyboard, a switch or a screen reader can resize it. Renders nothing in a drawer with no
 * `snapPoints`.
 */
function DrawerSizeControl({
  className,
  labels,
  label = "Size",
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** The name of each size, in the order of `snapPoints`: `["Peek", "Half", "Full"]`. */
  labels: string[];
  /**
   * The accessible name of the group of sizes.
   * @default "Size"
   */
  label?: string;
}) {
  const snap = useDrawerSnap();
  if (!snap) return null;
  const { snapPoints, activeIndex, setActiveSnapPoint } = snap;
  return (
    <div data-slot="drawer-size-control" className={cn("px-4 pb-3", className)} {...props}>
      <ToggleGroup
        type="single"
        variant="outline"
        value={String(activeIndex)}
        // A single toggle group lets its pressed item be pressed off; a sheet is always at a size.
        onValueChange={(value) => {
          if (value) setActiveSnapPoint(snapPoints[Number(value)] ?? null);
        }}
        aria-label={label}
        className="w-full"
      >
        {snapPoints.map((snapPoint, index) => (
          <ToggleGroupItem key={String(snapPoint)} value={String(index)} className="h-9 flex-1">
            {labels[index] ?? String(snapPoint)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

/**
 * The body of a bottom sheet, under its header. It scrolls only at the last snap point: below
 * that, the sheet shows what fits and a drag on the body moves the sheet instead of the content.
 */
function DrawerSheetBody({ className, ...props }: React.ComponentProps<"div">) {
  const snap = useDrawerSnap();
  const scrolls = !snap || snap.activeIndex === snap.snapPoints.length - 1;
  return (
    <div
      data-slot="drawer-sheet-body"
      data-scrollable={scrolls}
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-4 overflow-hidden overscroll-contain px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] data-[scrollable=true]:overflow-y-auto",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A part of a bottom sheet's body that only a large enough size shows. Below that size it is
 * dimmed and `inert`, so Tab never lands on a control the sheet is not showing; it lights up as
 * the sheet settles on a size that shows it.
 */
function DrawerSheetSection({
  className,
  from,
  ref,
  ...props
}: React.ComponentProps<"section"> & {
  /** The index in `snapPoints` of the smallest size that shows this section. */
  from: number;
}) {
  const snap = useDrawerSnap();
  const shown = !snap || snap.activeIndex >= from;
  const section = React.useRef<HTMLElement | null>(null);
  // A section that turns inert while it holds focus (the sheet dragged down from under a focused
  // button) would drop focus to <body>, outside the dialog. Keep it in the sheet instead.
  React.useLayoutEffect(() => {
    const element = section.current;
    if (shown || !element?.contains(document.activeElement)) return;
    element.closest<HTMLElement>("[data-slot=drawer-content]")?.focus({ preventScroll: true });
  }, [shown]);
  return (
    <section
      ref={(node) => {
        section.current = node;
        if (typeof ref === "function") return ref(node);
        if (ref) ref.current = node;
      }}
      data-slot="drawer-sheet-section"
      inert={!shown}
      className={cn(
        "flex flex-col gap-3 transition-opacity duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] inert:opacity-35",
        className,
      )}
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  drawerContentVariants,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  DrawerSizeControl,
  DrawerSheetBody,
  DrawerSheetSection,
};
