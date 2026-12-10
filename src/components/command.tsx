"use client";

import * as React from "react";
import { Command as CommandPrimitive, useCommandState } from "cmdk";
import { cn } from "cn";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/dialog";
import { InputGroup, InputGroupAddon } from "@/components/input-group";
import { SearchIcon, CheckIcon } from "lucide-react";

/** How long the status text must stay the same before it is spoken, in milliseconds. */
const STATUS_SETTLE_MS = 500;

const defaultResultsLabel = (count: number) =>
  count === 0 ? "No results" : count === 1 ? "1 result" : `${count} results`;

/** Lets `CommandLoading` tell the status region that results are on their way. */
const CommandLoadingContext = React.createContext<(() => () => void) | null>(null);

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
  const [loaders, setLoaders] = React.useState(0);
  const register = React.useCallback(() => {
    setLoaders((n) => n + 1);
    return () => setLoaders((n) => n - 1);
  }, []);
  return (
    <CommandLoadingContext value={register}>
      <CommandPrimitive
        data-slot="command"
        className={cn(
          "flex size-full flex-col overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground",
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
    </CommandLoadingContext>
  );
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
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
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn("top-1/3 translate-y-0 overflow-hidden rounded-xl! p-0", className)}
        showCloseButton={showCloseButton}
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
      <InputGroup className="h-8! bg-input/20 dark:bg-input/30">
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
        "no-scrollbar max-h-72 supports-[animation-timeline:scroll()]:scroll-fade-y scroll-py-1 overflow-x-hidden py-0.5 overflow-y-auto outline-none",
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

/**
 * Shown while asynchronous items are on their way: mount it while loading and unmount it when the
 * items arrive. The status region of the enclosing `Command` says `loadingLabel` for as long as it
 * is mounted, so a screen reader hears that results are coming. Its children are the visible
 * message; cmdk hides them from assistive technology and names the `progressbar` with `label`.
 */
function CommandLoading({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Loading>) {
  const register = React.use(CommandLoadingContext);
  React.useEffect(() => register?.(), [register]);
  return (
    <CommandPrimitive.Loading
      data-slot="command-loading"
      className={cn("py-6 text-center text-xs/relaxed text-muted-foreground", className)}
      {...props}
    />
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
        "overflow-hidden p-1 text-foreground **:[[cmdk-group-heading]]:px-2.5 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground",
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
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "group/command-item relative flex min-h-7 cursor-default items-center gap-2 rounded-md px-2.5 py-1.5 text-xs/relaxed outline-hidden select-none in-data-[slot=dialog-content]:rounded-md data-disabled:pointer-events-none data-disabled:opacity-50 data-selected:bg-muted data-selected:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 data-selected:*:[svg]:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
      <CheckIcon className="ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-checked/command-item:opacity-100" />
    </CommandPrimitive.Item>
  );
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        "ml-auto text-[0.625rem] tracking-widest text-muted-foreground group-data-selected/command-item:text-foreground",
        className,
      )}
      {...props}
    />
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
};
