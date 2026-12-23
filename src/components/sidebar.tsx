"use client";

import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PanelLeftCloseIcon,
  PanelLeftIcon,
  PanelLeftOpenIcon,
  PanelRightCloseIcon,
  PanelRightOpenIcon,
} from "lucide-react";

import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/button";
import { Input } from "@/components/input";
import { Separator } from "@/components/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/sheet";
import { Skeleton } from "@/components/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/tooltip";

const SIDEBAR_COOKIE_NAME = "sidebar_state";
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const SIDEBAR_WIDTH = "16rem";
const SIDEBAR_WIDTH_MOBILE = "18rem";
const SIDEBAR_WIDTH_ICON = "3rem";
const SIDEBAR_KEYBOARD_SHORTCUT = "b";

// Layout effects warn on the server; there the effect has nothing to do anyway.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** The stored state, or `undefined` when nothing (or nothing valid) is stored. */
function readSidebarCookie(): boolean | undefined {
  const match = document.cookie.match(new RegExp(`(?:^|; )${SIDEBAR_COOKIE_NAME}=(true|false)`));
  return match ? match[1] === "true" : undefined;
}

type SidebarContextProps = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
  /** The `id` of the panel the trigger and the rail control (their `aria-controls`). */
  panelId: string;
};
const SidebarContext = React.createContext<SidebarContextProps | null>(null);

/** Which of the brand row's two toggles should take focus as it mounts. */
type FocusHandoff = "brand" | "collapse" | null;
const SidebarFocusHandoffContext = React.createContext<React.RefObject<FocusHandoff> | null>(null);

/** What a part inside the panel knows about the panel it sits in. */
type SidebarPanelContextProps = {
  side: "left" | "right";
  collapsible: "offcanvas" | "icon" | "none";
  /** Whether the panel is the phone's Sheet. */
  mobile: boolean;
};
const SidebarPanelContext = React.createContext<SidebarPanelContextProps | null>(null);

/** Inputs that take no typed text, where Ctrl or Cmd+B means nothing else. */
const NON_TEXT_INPUTS = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);
/** Where Ctrl or Cmd+B is the writer's (bold, for one), not the sidebar's. */
function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true;
  if (target instanceof HTMLInputElement) return !NON_TEXT_INPUTS.has(target.type);
  return (
    target.isContentEditable ||
    target.closest('[contenteditable]:not([contenteditable="false"])') !== null
  );
}
function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }
  return context;
}
function SidebarProvider({
  defaultOpen,
  open: openProp,
  onOpenChange: setOpenProp,
  persist = true,
  keyboardShortcut = SIDEBAR_KEYBOARD_SHORTCUT,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** The first state. Left unset, the provider restores the last one from its cookie. */
  defaultOpen?: boolean;
  /** Whether the sidebar is expanded, to control it. Pair it with `onOpenChange`. */
  open?: boolean;
  /**
   * Runs with the new state when the reader toggles the sidebar, by the trigger, the rail or the
   * keyboard shortcut.
   */
  onOpenChange?: (open: boolean) => void;
  /** Remembers the state in the `sidebar_state` cookie. `false` for a sidebar that should not. */
  persist?: boolean;
  /**
   * The key that toggles the sidebar with ⌘ or Ctrl; `false` for none. It is ignored in a text
   * field, a `select` and an editable region, and when something already handled the key.
   */
  keyboardShortcut?: string | false;
}) {
  const isMobile = useIsMobile();
  const panelId = React.useId();
  const [openMobile, setOpenMobile] = React.useState(false);
  // This is the internal state of the sidebar.
  // We use openProp and setOpenProp for control from outside the component.
  const [_open, _setOpen] = React.useState(defaultOpen ?? true);
  const open = openProp ?? _open;
  // Restore the stored state once mounted, before the first paint, so the
  // server and the first client render agree. A server that reads the cookie
  // itself passes `defaultOpen` and skips this.
  useIsomorphicLayoutEffect(() => {
    if (!persist || defaultOpen !== undefined || openProp !== undefined) return;
    const stored = readSidebarCookie();
    if (stored !== undefined) _setOpen(stored);
    // Only on mount: later changes are the reader's own.
  }, []);
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value;
      if (setOpenProp) {
        setOpenProp(openState);
      } else {
        _setOpen(openState);
      }
      // This sets the cookie to keep the sidebar state.
      if (persist) {
        document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
      }
    },
    [setOpenProp, open, persist],
  );
  // Helper to toggle the sidebar.
  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open);
  }, [isMobile, setOpen, setOpenMobile]);
  // A toggle from the keyboard shortcut is instant: a key is pressed again and again, and a
  // panel that slides on every press lags behind the hand. `data-instant` turns the shell's
  // transitions off for the frame the state changes in, and is gone two frames later. Each press
  // takes a new number, so a held key that lands between the clear and its render re-arms it.
  const [instantPress, setInstantPress] = React.useState(0);
  const [clearedPress, setClearedPress] = React.useState(0);
  const instant = instantPress !== clearedPress;
  React.useEffect(() => {
    if (instantPress === 0) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setClearedPress(instantPress));
    });
    return () => cancelAnimationFrame(frame);
  }, [instantPress]);
  // Adds a keyboard shortcut to toggle the sidebar.
  React.useEffect(() => {
    if (!keyboardShortcut) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || isEditableTarget(event.target)) return;
      if (event.key === keyboardShortcut && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setInstantPress((press) => press + 1);
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar, keyboardShortcut]);
  // Which of the brand row's two toggles takes focus as it mounts (see `useFocusHandoff`).
  const handoff = React.useRef<FocusHandoff>(null);
  // We add a state so that we can do data-state="expanded" or "collapsed".
  // This makes it easier to style the sidebar with Tailwind classes.
  const state = open ? "expanded" : "collapsed";
  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
      panelId,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar, panelId],
  );
  // The provider brings the tooltip provider its menu buttons' `tooltip` needs.
  return (
    <SidebarContext.Provider value={contextValue}>
      <SidebarFocusHandoffContext.Provider value={handoff}>
        <TooltipProvider delayDuration={0}>
          <div
            data-slot="sidebar-wrapper"
            data-instant={instant || undefined}
            style={
              {
                "--sidebar-width": SIDEBAR_WIDTH,
                "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
                ...style,
              } as React.CSSProperties
            }
            className={cn(
              "group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar data-instant:**:transition-none",
              className,
            )}
            {...props}
          >
            {children}
          </div>
        </TooltipProvider>
      </SidebarFocusHandoffContext.Provider>
    </SidebarContext.Provider>
  );
}
/**
 * The navigable panel. On every breakpoint `className`, `dir`, `style` and the rest of the props
 * land on the panel surface: the fixed container on a desktop, the `Sheet` content on a phone and
 * the single box of `collapsible="none"`. The generated `id` that the trigger's `aria-controls`
 * names sits on the panel's root (the wrapper around the container on a desktop), so an `id` of
 * yours goes to the container there; on a phone and with `collapsible="none"` it replaces the
 * generated one.
 */
function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  mobileTitle = "Sidebar",
  mobileDescription = "Displays the mobile sidebar.",
  className,
  style,
  children,
  id,
  ...props
}: React.ComponentProps<"div"> & {
  /** The edge the sidebar sits on, and the edge a phone's sheet slides in from. */
  side?: "left" | "right";
  /**
   * `sidebar` is attached to its edge and bordered; `floating` is detached, with a ring and a
   * shadow; `inset` is detached and sits behind a `SidebarInset`.
   */
  variant?: "sidebar" | "floating" | "inset";
  /**
   * What collapsing does. `offcanvas` slides the sidebar out of view, `icon` shrinks it to a rail
   * of icons, and `none` is never collapsible.
   */
  collapsible?: "offcanvas" | "icon" | "none";
  /** The title that names the sheet on a phone. It is `sr-only`, read by assistive technology. */
  mobileTitle?: string;
  /** The description of the sheet on a phone, `sr-only` like the title. */
  mobileDescription?: string;
}) {
  const { isMobile, state, openMobile, setOpenMobile, panelId } = useSidebar();
  const mobile = isMobile && collapsible !== "none";
  const panel = React.useMemo<SidebarPanelContextProps>(
    () => ({ side, collapsible, mobile }),
    [side, collapsible, mobile],
  );
  const content = (
    <SidebarPanelContext.Provider value={panel}>{children}</SidebarPanelContext.Provider>
  );
  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        id={id ?? panelId}
        className={cn(
          "flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground",
          className,
        )}
        style={style}
        {...props}
      >
        {content}
      </div>
    );
  }
  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          id={id ?? panelId}
          className={cn(
            // A Sheet holding a `SidebarEdgeTrigger` draws its overflow, so the knob can ride its
            // edge; its content then scrolls inside `SidebarContent`. Without one, the Sheet
            // scrolls as it always did.
            "w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground has-data-[slot=sidebar-edge-trigger]:overflow-visible [&>button]:hidden",
            className,
          )}
          style={
            {
              "--sidebar-width": SIDEBAR_WIDTH_MOBILE,
              ...style,
            } as React.CSSProperties
          }
          side={side}
          {...props}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>{mobileTitle}</SheetTitle>
            <SheetDescription>{mobileDescription}</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">{content}</div>
        </SheetContent>
      </Sheet>
    );
  }
  return (
    <div
      id={panelId}
      className="group peer hidden text-sidebar-foreground md:block"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      {/* This is what handles the sidebar gap on desktop */}
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "group-data-[collapsible=offcanvas]:w-0",
          "group-data-[side=right]:rotate-180",
          variant === "floating" || variant === "inset"
            ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)",
        )}
      />
      <div
        data-slot="sidebar-container"
        data-side={side}
        id={id}
        className={cn(
          // Off canvas it slides on `translate`, which the compositor runs, rather than on `left`.
          "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[translate,width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:-translate-x-full data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:translate-x-full md:flex",
          // Adjust the padding for floating and inset variants.
          variant === "floating" || variant === "inset"
            ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
          className,
        )}
        style={style}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="flex size-full flex-col bg-sidebar group-data-[variant=floating]:rounded-surface group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1 group-data-[variant=floating]:ring-sidebar-border"
        >
          {content}
        </div>
      </div>
    </div>
  );
}
/** Toggles the sidebar after your `onClick`, unless that calls `preventDefault`. */
function SidebarTrigger({
  className,
  onClick,
  label = "Toggle Sidebar",
  ...props
}: React.ComponentProps<typeof Button> & {
  /** The button's accessible name, as `sr-only` text: the button holds only an icon. */
  label?: string;
}) {
  const { toggleSidebar, isMobile, open, openMobile, panelId } = useSidebar();
  const expanded = isMobile ? openMobile : open;
  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      // The ghost variant fills an expanded button, as a menu's trigger wants. The sidebar is
      // open most of the time, so the trigger announces it but is drawn at rest, hover kept.
      className={cn(
        "aria-expanded:bg-transparent aria-expanded:hover:bg-muted dark:aria-expanded:hover:bg-muted/50",
        className,
      )}
      aria-expanded={expanded}
      aria-controls={!isMobile || openMobile ? panelId : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleSidebar();
      }}
      {...props}
    >
      <PanelLeftIcon className="cn-rtl-flip" />
      <span className="sr-only">{label}</span>
    </Button>
  );
}
/** Toggles the sidebar after your `onClick`, unless that calls `preventDefault`. */
function SidebarRail({
  className,
  onClick,
  label = "Toggle Sidebar",
  ...props
}: React.ComponentProps<"button"> & {
  /** The rail's accessible name and tooltip. */
  label?: string;
}) {
  const { toggleSidebar, isMobile, open, openMobile, panelId } = useSidebar();
  const expanded = isMobile ? openMobile : open;
  return (
    <button
      type="button"
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={!isMobile || openMobile ? panelId : undefined}
      tabIndex={-1}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleSidebar();
      }}
      title={label}
      className={cn(
        "absolute inset-y-0 z-20 hidden w-4 transition-all ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:start-1/2 after:w-[2px] hover:after:bg-sidebar-border sm:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2",
        "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full hover:group-data-[collapsible=offcanvas]:bg-sidebar",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
        className,
      )}
      {...props}
    />
  );
}
/**
 * The brand row's two toggles take each other's place: using one removes it and mounts the other.
 * Focus left on a removed button falls to <body>, so the one leaving hands focus to the one
 * arriving. The handoff is dropped after a frame if nothing took it.
 *
 * A ref callback, not an effect: React attaches it as the button enters the page and calls its
 * cleanup before the button leaves, while it can still hold focus.
 */
function useFocusHandoff(me: "brand" | "collapse") {
  const handoff = React.useContext(SidebarFocusHandoffContext);
  return React.useCallback(
    (element: HTMLButtonElement | null) => {
      if (!element || !handoff) return;
      if (handoff.current === me) {
        handoff.current = null;
        element.focus({ preventScroll: true });
      }
      return () => {
        if (element !== document.activeElement) return;
        const next = me === "brand" ? "collapse" : "brand";
        handoff.current = next;
        requestAnimationFrame(() => {
          if (handoff.current === next) handoff.current = null;
        });
      };
    },
    [handoff, me],
  );
}

/** Calls the caller's `onClick`, then toggles the sidebar unless that prevented the default. */
function useToggleProps(onClick: React.MouseEventHandler<HTMLButtonElement> | undefined) {
  const { toggleSidebar, isMobile, open, openMobile, panelId } = useSidebar();
  const expanded = isMobile ? openMobile : open;
  return {
    type: "button" as const,
    "aria-expanded": expanded,
    // The phone's Sheet exists only while open, so it is named only then, as by the trigger.
    "aria-controls": !isMobile || openMobile ? panelId : undefined,
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) toggleSidebar();
    },
  };
}

/**
 * The brand row at the top of the panel, in a `SidebarHeader`: your brand or workspace switcher,
 * with the button that collapses the panel at its end. Collapsed to icons, the row is only
 * `logo`, which becomes the button that expands the panel again. In the phone's Sheet the row
 * shows only your content; a `SidebarEdgeTrigger` closes the Sheet there.
 */
function SidebarBrand({
  className,
  logo,
  label = "Toggle Sidebar",
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** The mark shown when the panel is collapsed to icons, where it is the button that expands it. */
  logo: React.ReactNode;
  /** The accessible name of the collapse button and of the logo's button. */
  label?: string;
}) {
  const { state, isMobile } = useSidebar();
  const panel = React.useContext(SidebarPanelContext);
  const desktop = !isMobile && !panel?.mobile;
  const collapsed = desktop && state === "collapsed";
  if (collapsed && panel?.collapsible === "icon") {
    return (
      <div data-slot="sidebar-brand" className={cn("flex", className)} {...props}>
        <SidebarBrandTrigger label={label}>{logo}</SidebarBrandTrigger>
      </div>
    );
  }
  return (
    <div
      data-slot="sidebar-brand"
      className={cn("flex min-w-0 items-center gap-1", className)}
      {...props}
    >
      <div className="min-w-0 flex-1">{children}</div>
      {desktop && !collapsed && panel?.collapsible !== "none" && (
        <SidebarCollapseButton label={label} side={panel?.side ?? "left"} />
      )}
    </div>
  );
}

/** The button at the end of the brand row that collapses the panel. */
function SidebarCollapseButton({ label, side }: { label: string; side: "left" | "right" }) {
  const ref = useFocusHandoff("collapse");
  const toggle = useToggleProps(undefined);
  const Icon = side === "left" ? PanelLeftCloseIcon : PanelRightCloseIcon;
  return (
    <button
      ref={ref}
      data-sidebar="collapse"
      data-slot="sidebar-collapse"
      className="flex size-7 shrink-0 items-center justify-center rounded-control text-sidebar-foreground/60 outline-hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:focus-ring active:scale-96 [&>svg]:size-4"
      {...toggle}
    >
      <Icon aria-hidden />
      <span className="sr-only">{label}</span>
    </button>
  );
}

/**
 * The logo as the button that expands a collapsed sidebar. It renders only while the sidebar is
 * collapsed on a desktop: `SidebarBrand` draws it in the icon rail, and for
 * `collapsible="offcanvas"`, where the panel leaves the screen, put it in the page's header.
 * Hovering or focusing it swaps the mark for the glyph of the action. Toggles after your
 * `onClick`, unless that calls `preventDefault`.
 */
function SidebarBrandTrigger({
  className,
  onClick,
  label = "Toggle Sidebar",
  side = "left",
  children,
  ...props
}: Omit<React.ComponentProps<"button">, "ref"> & {
  /** The button's accessible name, as `sr-only` text: the button shows only the logo. */
  label?: string;
  /**
   * The sidebar's `side`, which the glyph shown on hover points from. Inside `Sidebar` the
   * panel's own side is used.
   * @default "left"
   */
  side?: "left" | "right";
}) {
  const { state, isMobile } = useSidebar();
  const panel = React.useContext(SidebarPanelContext);
  const ref = useFocusHandoff("brand");
  const toggle = useToggleProps(onClick);
  if (isMobile || state !== "collapsed") return null;
  // In the rail it sits on the sidebar's surface, in the page's header on the page's.
  const inPanel = panel !== null;
  const Icon = (panel?.side ?? side) === "left" ? PanelLeftOpenIcon : PanelRightOpenIcon;
  return (
    <button
      ref={ref}
      data-sidebar="brand-trigger"
      data-slot="sidebar-brand-trigger"
      data-placement={inPanel ? "panel" : "page"}
      className={cn(
        "group/brand-trigger relative grid size-8 shrink-0 place-items-center rounded-control outline-hidden transition-transform duration-100 ease-out focus-visible:focus-ring active:scale-96 *:[grid-area:1/1]",
        inPanel ? "text-sidebar-foreground" : "text-foreground",
        className,
      )}
      {...props}
      {...toggle}
    >
      {/* The mark is decoration here: the button is named by `label`, not by the logo. */}
      <span aria-hidden data-slot="sidebar-brand-trigger-logo" className="grid place-items-center">
        {children}
      </span>
      <span
        aria-hidden
        data-slot="sidebar-brand-trigger-glyph"
        className={cn(
          "grid size-full place-items-center rounded-[inherit] opacity-0 group-hover/brand-trigger:opacity-100 group-focus-visible/brand-trigger:opacity-100 [&>svg]:size-4",
          inPanel ? "bg-sidebar-accent text-sidebar-accent-foreground" : "bg-muted text-foreground",
        )}
      >
        <Icon />
      </span>
      <span className="sr-only">{label}</span>
    </button>
  );
}

/**
 * On a phone, where the sidebar is a Sheet and has no edge on screen, the control on an edge.
 * In the page (inside `SidebarInset`, which it is placed against) it is a tab on the screen's
 * edge that opens the Sheet; inside `Sidebar` it is a 24px knob on the Sheet's edge that closes
 * it. On a desktop it renders nothing. Toggles after your `onClick`, unless that calls
 * `preventDefault`.
 */
function SidebarEdgeTrigger({
  className,
  onClick,
  label = "Toggle Sidebar",
  side: sideProp = "left",
  ...props
}: React.ComponentProps<"button"> & {
  /** The button's accessible name, as `sr-only` text: the button shows only a chevron. */
  label?: string;
  /**
   * The screen edge the tab sits on, which should be the sidebar's `side`. Inside `Sidebar` the
   * knob takes the panel's own side.
   * @default "left"
   */
  side?: "left" | "right";
}) {
  const { isMobile } = useSidebar();
  const panel = React.useContext(SidebarPanelContext);
  const toggle = useToggleProps(onClick);
  if (!isMobile) return null;
  const knob = panel?.mobile === true;
  const side = knob ? panel.side : sideProp;
  // The chevron points where the panel will go: out from the edge to open, back to close.
  const Icon = (side === "left") === knob ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <button
      data-sidebar="edge-trigger"
      data-slot="sidebar-edge-trigger"
      data-placement={knob ? "panel" : "page"}
      data-side={side}
      className={cn(
        "absolute z-30 grid place-items-center bg-background text-muted-foreground outline-hidden select-none focus-visible:focus-ring active:scale-94 [&>svg]:size-4",
        knob
          ? // A 24px knob half over the Sheet's edge; its hit area reaches 40px.
            "top-10 size-6 rounded-control shadow-xs ring-1 ring-sidebar-border after:absolute after:-inset-2 data-[side=left]:-right-3 data-[side=right]:-left-3"
          : // A tab on the screen's edge, 44px tall for a thumb.
            "top-0.5 h-11 w-6 shadow-xs ring-1 ring-border data-[side=left]:left-0 data-[side=left]:rounded-r-control data-[side=right]:right-0 data-[side=right]:rounded-l-control",
        className,
      )}
      {...props}
      {...toggle}
    >
      <Icon aria-hidden />
      <span className="sr-only">{label}</span>
    </button>
  );
}

function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex w-full flex-1 flex-col bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-surface md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2",
        className,
      )}
      {...props}
    />
  );
}
function SidebarInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("h-8 w-full border-input bg-muted/20 dark:bg-muted/30", className)}
      {...props}
    />
  );
}
function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  );
}
function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  );
}
function SidebarSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("mx-2 bg-sidebar-border data-horizontal:w-auto", className)}
      {...props}
    />
  );
}
function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "no-scrollbar flex min-h-0 flex-1 flex-col gap-0 overflow-auto supports-[animation-timeline:scroll()]:scroll-fade-y group-data-[collapsible=icon]:overflow-hidden",
        className,
      )}
      {...props}
    />
  );
}
function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col px-2 py-1", className)}
      {...props}
    />
  );
}
function SidebarGroupLabel({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & {
  /** Renders the child element in place of the `<div>`, so the label can be a heading or a link. */
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        "flex h-8 shrink-0 items-center rounded-control px-2 text-xs text-sidebar-foreground/70 outline-hidden transition-[margin,opacity] duration-200 ease-linear group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0 focus-visible:focus-ring [&>svg]:size-4 [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}
function SidebarGroupAction({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & {
  /** Renders the child element in place of the `<button>`, so the action can be a link. */
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="sidebar-group-action"
      data-sidebar="group-action"
      className={cn(
        "absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-mark p-0 text-sidebar-foreground outline-hidden transition-transform group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:focus-ring md:after:hidden [&>svg]:size-4 [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}
function SidebarGroupContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full text-xs", className)}
      {...props}
    />
  );
}
function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col gap-px", className)}
      {...props}
    />
  );
}
function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  );
}
const sidebarMenuButtonVariants = cva(
  "peer/menu-button group/menu-button flex w-full items-center gap-2 overflow-hidden rounded-control p-2 text-left text-xs outline-hidden transition-[width,height,padding] not-group-has-data-[sidebar=menu-action]/menu-item:has-[>[data-slot=badge][data-variant=count]:last-child]:pr-1 group-has-data-[sidebar=menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:focus-ring active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate",
  {
    variants: {
      /** `default` is plain; `outline` draws a hairline around the button. */
      variant: {
        default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        outline:
          "bg-background shadow-[0_0_0_1px_var(--sidebar-border)] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_var(--sidebar-accent)]",
      },
      /** The button's height: `default`, `sm` or `lg`. */
      size: {
        default: "h-8 text-xs",
        sm: "h-7 text-xs",
        lg: "h-12 text-xs group-data-[collapsible=icon]:p-0!",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  /**
   * Renders the child element in place of the `<button>`, so the entry can be a link: the usual way
   * to make it navigate.
   */
  asChild?: boolean;
  /**
   * Marks the entry for the current page: it takes the active style and, with `asChild`,
   * `aria-current="page"`.
   */
  isActive?: boolean;
  /**
   * Names the button in a tooltip while the sidebar is collapsed to icons: a string, or the props
   * of a `TooltipContent`. It is never shown on a phone.
   */
  tooltip?: string | React.ComponentProps<typeof TooltipContent>;
} & VariantProps<typeof sidebarMenuButtonVariants>) {
  const Comp = asChild ? Slot.Root : "button";
  const { isMobile, state } = useSidebar();
  // The tooltip names an icon-only button, so it only exists while the sidebar is collapsed on
  // a desktop. It stays closed otherwise: open content that is merely hidden would still hold a
  // dismissable layer, and the first Escape would close it instead of the Sheet.
  const tooltipVisible = state === "collapsed" && !isMobile;
  const [tooltipOpen, setTooltipOpen] = React.useState(false);
  if (!tooltipVisible && tooltipOpen) {
    setTooltipOpen(false);
  }
  const button = (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="sidebar-menu-button"
      data-sidebar="menu-button"
      data-size={size}
      data-active={isActive}
      // A link says which page it is; a button's selected state is the caller's to word.
      aria-current={asChild && isActive ? "page" : undefined}
      className={cn(sidebarMenuButtonVariants({ variant, size }), className)}
      {...props}
    />
  );
  if (!tooltip) {
    return button;
  }
  if (typeof tooltip === "string") {
    tooltip = {
      children: tooltip,
    };
  }
  return (
    <Tooltip
      open={tooltipVisible && tooltipOpen}
      onOpenChange={(next) => setTooltipOpen(tooltipVisible && next)}
    >
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" align="center" {...tooltip} />
    </Tooltip>
  );
}
function SidebarMenuAction({
  className,
  asChild = false,
  showOnHover = false,
  ...props
}: React.ComponentProps<"button"> & {
  /** Renders the child element in place of the `<button>`, so the action can be a link. */
  asChild?: boolean;
  /** Hides the action until the row is hovered or has focus inside it. */
  showOnHover?: boolean;
}) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      type={asChild ? undefined : "button"}
      data-slot="sidebar-menu-action"
      data-sidebar="menu-action"
      className={cn(
        "absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-[max(0px,var(--radius-control)-4px)] p-0 text-sidebar-foreground outline-hidden transition-transform group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 after:absolute after:-inset-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:focus-ring md:after:hidden [&>svg]:size-4 [&>svg]:shrink-0",
        showOnHover &&
          "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-sidebar-accent-foreground aria-expanded:opacity-100 md:opacity-0",
        className,
      )}
      {...props}
    />
  );
}
function SidebarMenuBadge({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none absolute right-1 flex h-5 min-w-5 items-center justify-center rounded-[max(0px,var(--radius-control)-4px)] px-1 text-xs font-medium text-sidebar-foreground tabular-nums select-none group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 peer-data-active/menu-button:text-sidebar-accent-foreground",
        className,
      )}
      {...props}
    />
  );
}
/** A well-mixed unsigned integer from a string, so ids that differ by one don't land together. */
function hashString(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  }
  hash = Math.imul(hash ^ (hash >>> 15), 2246822519);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489917);
  return (hash ^ (hash >>> 16)) >>> 0;
}
function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  /** Draws a square placeholder for an icon ahead of the text bar. */
  showIcon?: boolean;
}) {
  // A width between 50 and 90%, taken from the instance's id: it differs from row to row, and the
  // server and the client agree on it, which a random number would not.
  const id = React.useId();
  const width = `${50 + (hashString(id) % 40)}%`;
  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-8 items-center gap-2 rounded-control px-2", className)}
      {...props}
    >
      {showIcon && <Skeleton className="size-4 rounded-mark" data-sidebar="menu-skeleton-icon" />}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1"
        data-sidebar="menu-skeleton-text"
        style={
          {
            "--skeleton-width": width,
          } as React.CSSProperties
        }
      />
    </div>
  );
}
function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l border-sidebar-border px-2.5 py-0.5 group-data-[collapsible=icon]:hidden",
        className,
      )}
      {...props}
    />
  );
}
function SidebarMenuSubItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  );
}
function SidebarMenuSubButton({
  asChild = false,
  size = "md",
  isActive = false,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  /** Renders the child element in place of the `<a>`, so a router link can be the entry. */
  asChild?: boolean;
  /** The link's text size: `md` or the smaller `sm`. */
  size?: "sm" | "md";
  /** Marks the link for the current page: it takes the active style and `aria-current="page"`. */
  isActive?: boolean;
}) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="sidebar-menu-sub-button"
      data-sidebar="menu-sub-button"
      data-size={size}
      data-active={isActive}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-control px-2 text-sidebar-foreground outline-hidden group-data-[collapsible=icon]:hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:focus-ring active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[size=md]:text-xs data-[size=sm]:text-xs data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground",
        className,
      )}
      {...props}
    />
  );
}
export {
  Sidebar,
  SidebarBrand,
  SidebarBrandTrigger,
  SidebarContent,
  SidebarEdgeTrigger,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};
