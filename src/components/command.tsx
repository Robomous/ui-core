"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Command as CommandPrimitive, useCommandState } from "cmdk";
import { cn } from "@/lib/utils";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/dialog";
import { InputGroup, InputGroupAddon } from "@/components/input-group";
import { Kbd, KbdGroup } from "@/components/kbd";
import { Skeleton } from "@/components/skeleton";
import { SearchIcon, CheckIcon } from "lucide-react";

/** How long the status text must stay the same before it is spoken, in milliseconds. */
const STATUS_SETTLE_MS = 500;

const defaultResultsLabel = (count: number) =>
  count === 0 ? "No results" : count === 1 ? "1 result" : `${count} results`;

/** Lets `CommandLoading` tell the status region that results are on their way. */
const CommandLoadingContext = React.createContext<(() => () => void) | null>(null);

/**
 * Lets a `CommandHighlight` tell `Command` that it is there, so the items stop painting their own
 * selected background and leave it to the one element that moves.
 */
const CommandHighlightContext = React.createContext<(() => () => void) | null>(null);

/** Whether a `CommandHighlight` is mounted in the enclosing `Command`. */
const CommandHighlightedContext = React.createContext(false);

/** A counter that a child part bumps while it is mounted, through the function it registers with. */
function useRegistry() {
  const [count, setCount] = React.useState(0);
  const register = React.useCallback(() => {
    setCount((n) => n + 1);
    return () => setCount((n) => n - 1);
  }, []);
  return [count, register] as const;
}

/**
 * `value`, once it has stopped changing for `STATUS_SETTLE_MS`. Typing changes the count on every
 * key; announcing each one would talk over the reader, so only the last is spoken.
 */
function useSettled(value: string) {
  const [settled, setSettled] = React.useState("");
  React.useEffect(() => {
    if (value === settled) return;
    const timer = setTimeout(() => setSettled(value), STATUS_SETTLE_MS);
    return () => clearTimeout(timer);
  }, [value, settled]);
  return settled;
}

/**
 * A polite, visually hidden live region inside `Command`: how many items match, or that results
 * are loading. cmdk's `CommandEmpty` is `role="presentation"` and text that appears is not
 * announced, so the message lives in a region that is always mounted and only its text changes.
 * It stays empty until the reader types or a load starts, so opening a palette does not speak, and
 * it speaks once the text has settled, not on every keystroke.
 */
function CommandStatus({
  loading,
  resultsLabel,
  loadingLabel,
}: {
  loading: boolean;
  resultsLabel: (count: number) => string;
  loadingLabel: string;
}) {
  const count = useCommandState((state) => state.filtered.count);
  const searching = useCommandState((state) => state.search !== "");
  const [touched, setTouched] = React.useState(false);
  if (!touched && (searching || loading)) setTouched(true);
  const message = !touched ? "" : loading ? loadingLabel : resultsLabel(count);
  const settled = useSettled(message);
  return (
    <div
      data-slot="command-status"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    >
      {settled}
    </div>
  );
}

function Command({
  className,
  children,
  resultsLabel,
  loadingLabel = "Loading results",
  ...props
}: React.ComponentProps<typeof CommandPrimitive> & {
  /**
   * The sentence the status region speaks for a result count, for another language or another
   * word than "results". Receives the number of matching items, which is `0` when none match.
   * Defaults to "No results", "1 result" and "N results".
   */
  resultsLabel?: (count: number) => string;
  /** What the status region says while a `CommandLoading` is mounted. */
  loadingLabel?: string;
}) {
  const [loaders, registerLoader] = useRegistry();
  const [highlights, registerHighlight] = useRegistry();
  return (
    <CommandLoadingContext value={registerLoader}>
      <CommandHighlightContext value={registerHighlight}>
        <CommandHighlightedContext value={highlights > 0}>
          <CommandPrimitive
            data-slot="command"
            className={cn(
              "flex size-full flex-col overflow-hidden rounded-surface bg-popover p-1 text-popover-foreground",
              className,
            )}
            {...props}
          >
            {children}
            <CommandStatus
              loading={loaders > 0}
              resultsLabel={resultsLabel ?? defaultResultsLabel}
              loadingLabel={loadingLabel}
            />
          </CommandPrimitive>
        </CommandHighlightedContext>
      </CommandHighlightContext>
    </CommandLoadingContext>
  );
}

/**
 * A `Command` in a modal dialog: the command palette. Its rows are a little taller and wider than
 * inline ones. A palette toggled from the keyboard many times a day should pass `animated={false}`,
 * so it opens and closes on the frame the key is pressed.
 */
function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  animated = true,
  ...props
}: React.ComponentProps<typeof Dialog> & {
  /**
   * The dialog's title. It is `sr-only`: nobody sees it, but it names the dialog for assistive
   * technology.
   */
  title?: string;
  /** The dialog's description, `sr-only` like the title. */
  description?: string;
  className?: string;
  /**
   * Shows the dialog's close button; a palette closes with Escape or a choice, so it is off by
   * default.
   */
  showCloseButton?: boolean;
  /**
   * Plays the dialog's open and close animation, on the surface and on the scrim behind it. Turn
   * it off for a palette toggled with a shortcut such as Cmd/Ctrl+K: it then appears and leaves on
   * the frame the key is pressed, however soon it is pressed again.
   */
  animated?: boolean;
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn(
          "top-1/3 translate-y-0 overflow-hidden rounded-overlay! p-0 *:data-[slot=command]:rounded-none sm:max-w-xl",
          className,
        )}
        showCloseButton={showCloseButton}
        animated={animated}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="p-1 pb-0">
      <InputGroup variant="outline" className="h-8!">
        <CommandPrimitive.Input
          data-slot="command-input"
          className={cn(
            "w-full text-xs/relaxed outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="size-3.5 shrink-0 opacity-50" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

/**
 * cmdk writes `role="listbox"` after the props it spreads, so a caller cannot override it. A listbox
 * must own an option or a group, and while no item matches it owns only the `CommandEmpty` message,
 * so the role is taken off the element for as long as the list is empty (axe `aria-required-children`).
 * Its `aria-label` goes with the role, because a name is not allowed on an element with none
 * (axe `aria-prohibited-attr`), which a list that starts empty, like one fed by a search, would show.
 */
function CommandList({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  const empty = useCommandState((state) => state.filtered.count === 0);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const nameRef = React.useRef<string | null>(null);
  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (empty) {
      nameRef.current = list.getAttribute("aria-label") ?? nameRef.current;
      list.removeAttribute("role");
      list.removeAttribute("aria-label");
    } else {
      list.setAttribute("role", "listbox");
      if (nameRef.current && !list.hasAttribute("aria-label")) {
        list.setAttribute("aria-label", nameRef.current);
      }
    }
  }, [empty, props.label]);
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  return (
    <CommandPrimitive.List
      ref={setRef}
      data-slot="command-list"
      className={cn(
        "no-scrollbar max-h-72 supports-[animation-timeline:scroll()]:scroll-fade-y scroll-py-1 overflow-x-hidden py-0.5 overflow-y-auto outline-none [&>[cmdk-list-sizer]]:relative",
        className,
      )}
      {...props}
    />
  );
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("py-6 text-center text-xs/relaxed", className)}
      {...props}
    />
  );
}

const commandLoadingVariants = cva("", {
  variants: {
    /**
     * `text` shows its children as a centred message. `skeleton` draws `rows` placeholder rows
     * shaped like the items on their way, under its children set as a group heading, so the list
     * keeps its shape while it loads.
     */
    variant: {
      text: "py-6 text-center text-xs/relaxed text-muted-foreground",
      skeleton: "p-1",
    },
  },
  defaultVariants: { variant: "text" },
});

/** The widths the label of a skeleton row cycles through, so the rows do not read as a grid. */
const SKELETON_WIDTHS = ["w-28", "w-40", "w-24", "w-32"];

/**
 * Shown while asynchronous items are on their way: mount it while loading and unmount it when the
 * items arrive. The status region of the enclosing `Command` says `loadingLabel` for as long as it
 * is mounted, so a screen reader hears that results are coming. Its children are the visible
 * message, or the heading over the `skeleton` rows; cmdk hides them from assistive technology and
 * names the `progressbar` with `label`.
 */
function CommandLoading({
  className,
  variant = "text",
  rows = 3,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Loading> &
  VariantProps<typeof commandLoadingVariants> & {
    /** How many placeholder rows the `skeleton` variant draws. */
    rows?: number;
  }) {
  const register = React.use(CommandLoadingContext);
  React.useEffect(() => register?.(), [register]);
  return (
    <CommandPrimitive.Loading
      data-slot="command-loading"
      data-variant={variant}
      className={cn(commandLoadingVariants({ variant }), className)}
      {...props}
    >
      {variant === "skeleton" ? (
        <>
          {children != null && (
            <div className="px-2.5 py-1.5 text-xs font-medium text-muted-foreground in-data-[slot=dialog-content]:px-3">
              {children}
            </div>
          )}
          {Array.from({ length: rows }, (_, i) => (
            <div
              key={i}
              data-slot="command-loading-row"
              className="flex min-h-7 items-center gap-2 px-2.5 py-1.5 in-data-[slot=dialog-content]:min-h-8 in-data-[slot=dialog-content]:px-3"
            >
              <Skeleton className="size-3.5 rounded-mark" />
              <Skeleton className={cn("h-2.5", SKELETON_WIDTHS[i % SKELETON_WIDTHS.length])} />
              <Skeleton className="ml-auto h-2.5 w-16" />
            </div>
          ))}
        </>
      ) : (
        children
      )}
    </CommandPrimitive.Loading>
  );
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden p-1 text-foreground **:[[cmdk-group-heading]]:px-2.5 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground in-data-[slot=dialog-content]:**:[[cmdk-group-heading]]:px-3",
        className,
      )}
      {...props}
    />
  );
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      // cmdk renders role="separator", which ARIA forbids inside a listbox (axe aria-required-children)
      aria-hidden="true"
      className={cn("-mx-1 my-1 h-px bg-border/50", className)}
      {...props}
    />
  );
}

function CommandItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  // With a highlight in the list, the one moving element paints the selected row, not the row.
  const highlighted = React.use(CommandHighlightedContext);
  const checkable = (props as Record<string, unknown>)["data-checked"] !== undefined;
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "group/command-item relative flex min-h-7 cursor-default items-center gap-2 rounded-[max(0px,var(--radius-surface)-4px)] px-2.5 py-1.5 text-xs/relaxed outline-hidden select-none in-data-[slot=dialog-content]:min-h-8 in-data-[slot=dialog-content]:px-3 data-disabled:pointer-events-none data-disabled:opacity-50 data-selected:bg-muted data-selected:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 data-selected:*:[svg]:text-foreground",
        highlighted && "data-selected:bg-transparent",
        className,
      )}
      {...props}
    >
      {children}
      {/* Only a row that can be checked, one given `data-checked` (true or false), keeps room for the tick. */}
      {checkable && (
        <CheckIcon className="ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-checked/command-item:opacity-100" />
      )}
    </CommandPrimitive.Item>
  );
}

/** Keys that move cmdk's selection: the arrows, Home and End, and its Ctrl+J/K/N/P bindings. */
function isNavigationKey(event: KeyboardEvent) {
  if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return true;
  return event.ctrlKey && /^[jknp]$/i.test(event.key);
}

/**
 * One element behind the selected row, in place of each row painting its own background. It slides
 * to the next row (140ms, a transition, so a held arrow key retargets it mid-flight) only when a
 * navigation key moved the selection; a pointer, a keystroke in the search or results that arrive
 * move it on the same frame. Put it first inside `CommandList`, so it scrolls with the rows. It is
 * decoration, hidden from assistive technology: `aria-selected` on the row says which is selected.
 */
function CommandHighlight({ className, ...props }: React.ComponentProps<"div">) {
  const ref = React.useRef<HTMLDivElement>(null);
  // cmdk's own state, not a watch on the DOM, says when the selection or the list changed.
  const value = useCommandState((state) => state.value);
  const search = useCommandState((state) => state.search);
  const count = useCommandState((state) => state.filtered.count);
  const motion = React.useRef<{ glide: boolean; shown: Element | null }>({
    glide: false,
    shown: null,
  });
  const register = React.use(CommandHighlightContext);
  // Rows give up their own selected background only once the highlight sits where it can follow
  // them, inside the list's sizer; anywhere else it would leave the selected row unmarked.
  React.useLayoutEffect(() => {
    if (!ref.current?.parentElement?.hasAttribute("cmdk-list-sizer")) return;
    return register?.();
  }, [register]);

  const place = React.useCallback(() => {
    const highlight = ref.current;
    const sizer = highlight?.parentElement;
    if (!highlight || !sizer) return;
    const state = motion.current;
    const item = sizer.querySelector('[cmdk-item][aria-selected="true"]');
    if (!item) {
      highlight.hidden = true;
      state.shown = null;
      return;
    }
    const from = sizer.getBoundingClientRect();
    const to = item.getBoundingClientRect();
    // Glide only from one row to another, and only after a navigation key.
    const glide = state.glide && state.shown !== null && state.shown !== item;
    highlight.toggleAttribute("data-glide", glide);
    highlight.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px)`;
    highlight.style.width = `${to.width}px`;
    highlight.style.height = `${to.height}px`;
    highlight.hidden = false;
    state.shown = item;
  }, []);

  React.useLayoutEffect(place, [place, value, search, count]);

  React.useEffect(() => {
    const highlight = ref.current;
    const sizer = highlight?.parentElement;
    const root = highlight?.closest("[cmdk-root]");
    if (!highlight || !sizer || !root) return;
    const state = motion.current;
    let frame = 0;
    const onKeyDown = (event: Event) => {
      state.glide = isNavigationKey(event as KeyboardEvent);
      // cmdk moves the selection within this key press. Whatever moves it later, such as results
      // that arrive, moves the highlight on the same frame.
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        state.glide = false;
      });
    };
    const onPointerMove = () => {
      state.glide = false;
    };
    root.addEventListener("keydown", onKeyDown, true);
    root.addEventListener("pointermove", onPointerMove, true);
    // Rows that load in, or a list that reflows, move the selected row without a new selection.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    observer?.observe(sizer);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("keydown", onKeyDown, true);
      root.removeEventListener("pointermove", onPointerMove, true);
      observer?.disconnect();
    };
  }, [place]);

  return (
    <div
      ref={ref}
      data-slot="command-highlight"
      aria-hidden="true"
      hidden
      className={cn(
        "pointer-events-none absolute top-0 left-0 rounded-[max(0px,var(--radius-surface)-4px)] bg-muted data-glide:transition-transform data-glide:duration-140 data-glide:ease-[cubic-bezier(0.23,1,0.32,1)]",
        className,
      )}
      {...props}
    />
  );
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        "ml-auto text-[0.625rem] tracking-widest text-muted-foreground group-data-selected/command-item:text-foreground group-data-selected/command-item:**:data-[slot=kbd]:bg-background",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A band across the foot of a palette that lists the keys it answers to: the arrows, Enter and
 * Escape, each with its word. Put it after `CommandList`. Its children follow the three, for a key
 * of your own such as the shortcut that toggles the palette.
 */
function CommandFooter({
  className,
  children,
  navigateLabel = "Navigate",
  selectLabel = "Select",
  closeLabel = "Close",
  ...props
}: React.ComponentProps<"div"> & {
  /** The word beside the arrow keys. */
  navigateLabel?: string;
  /** The word beside Enter: what choosing a row does, such as "Open" or "Run". */
  selectLabel?: string;
  /** The word beside Escape. `null` leaves the key out, for a list that Escape does not close. */
  closeLabel?: string | null;
}) {
  const hint = "flex items-center gap-1.5";
  return (
    <div
      data-slot="command-footer"
      className={cn(
        "-mx-1 mt-1 -mb-1 flex flex-wrap items-center gap-x-3 gap-y-1 border-t bg-muted/40 px-3 py-1.5 text-[0.625rem] text-muted-foreground",
        className,
      )}
      {...props}
    >
      <span className={hint}>
        <KbdGroup>
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
        </KbdGroup>
        {navigateLabel}
      </span>
      <span className={hint}>
        <Kbd>↵</Kbd>
        {selectLabel}
      </span>
      {closeLabel != null && (
        <span className={hint}>
          <Kbd>esc</Kbd>
          {closeLabel}
        </span>
      )}
      {children}
    </div>
  );
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandLoading,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
  CommandHighlight,
  CommandFooter,
  commandLoadingVariants,
};
