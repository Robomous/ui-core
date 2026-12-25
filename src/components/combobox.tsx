"use client";

import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { createVirtualizer } from "@ui-sdk/core";

import { cn } from "@/lib/utils";
import { Button } from "./button.js";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group.js";
import { ChevronDownIcon, XIcon, CheckIcon } from "lucide-react";

const Combobox = ComboboxPrimitive.Root;

/**
 * The value the combobox holds, read by a render function.
 * @virtual
 */
function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

function ComboboxTrigger({
  className,
  children,
  label = "Show options",
  ...props
}: ComboboxPrimitive.Trigger.Props & {
  /** The accessible name of the chevron button, which holds only an icon. */
  label?: string;
}) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      aria-label={label}
      className={cn("[&_svg:not([class*='size-'])]:size-3.5", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="pointer-events-none size-3.5 text-muted-foreground" />
    </ComboboxPrimitive.Trigger>
  );
}

function ComboboxClear({
  className,
  label = "Clear",
  ...props
}: ComboboxPrimitive.Clear.Props & {
  /** The accessible name of the clear button, which holds only an icon. */
  label?: string;
}) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      aria-label={label}
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn(className)}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  );
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  triggerLabel,
  clearLabel,
  ...props
}: ComboboxPrimitive.Input.Props & {
  /** Shows the chevron button that opens the list. */
  showTrigger?: boolean;
  /** Shows a clear button once there is a value; it replaces the chevron while it is there. */
  showClear?: boolean;
  /** The accessible name of the chevron button, which holds only an icon. */
  triggerLabel?: string;
  /** The accessible name of the clear button, which holds only an icon. */
  clearLabel?: string;
}) {
  return (
    <InputGroup variant="outline" className={cn("w-auto", className)}>
      <ComboboxPrimitive.Input render={<InputGroupInput disabled={disabled} />} {...props} />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            asChild
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
            disabled={disabled}
          >
            <ComboboxTrigger label={triggerLabel} />
          </InputGroupButton>
        )}
        {showClear && <ComboboxClear disabled={disabled} label={clearLabel} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  );
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  >) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          className={cn(
            "group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] origin-(--transform-origin) overflow-hidden rounded-surface bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[chips=true]:min-w-(--anchor-width) data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-7 *:data-[slot=input-group]:border-none *:data-[slot=input-group]:bg-input/20 *:data-[slot=input-group]:shadow-none dark:bg-popover data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className,
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

/**
 * The accessible name of a field, read from the DOM: its `aria-label`, the text of the elements its
 * `aria-labelledby` names, or its `<label>`s. Base UI hands the popup list no name, so
 * `ComboboxList` borrows the field's.
 */
function fieldName(field: Element): string | undefined {
  const text = (nodes: Iterable<Element | null>) =>
    [...nodes]
      .map((node) => node?.textContent?.trim())
      .filter(Boolean)
      .join(" ");
  const label = field.getAttribute("aria-label")?.trim();
  if (label) return label;
  const labelledBy = field.getAttribute("aria-labelledby")?.trim();
  if (labelledBy) {
    const named = text(labelledBy.split(/\s+/).map((id) => field.ownerDocument.getElementById(id)));
    if (named) return named;
  }
  const labels = (field as HTMLInputElement).labels;
  return (labels && text(labels)) || undefined;
}

/** The open combobox field that owns `list`: the one that controls it, else the one input open. */
function fieldOf(list: HTMLElement): Element | undefined {
  const open = [...list.ownerDocument.querySelectorAll('[role="combobox"][aria-expanded="true"]')];
  return (
    open.find((field) => field.getAttribute("aria-controls") === list.id) ??
    open.find((field) => field.tagName === "INPUT") ??
    open[0]
  );
}

/**
 * Named after the field that opens it, so a screen reader announces "Fruit, list" and not just
 * "list". Pass `aria-label` or `aria-labelledby` to name it otherwise.
 */
function ComboboxList({ className, ref, ...props }: ComboboxPrimitive.List.Props) {
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const [name, setName] = React.useState<string>();
  // The field and the list are siblings under the root, so the name is read from the DOM when the
  // list mounts, which is when the popup opens: the field is already expanded by then.
  React.useLayoutEffect(() => {
    const list = listRef.current;
    const field = list && fieldOf(list);
    setName(field ? fieldName(field) : undefined);
  }, []);
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  return (
    <ComboboxPrimitive.List
      ref={setRef}
      data-slot="combobox-list"
      aria-label={name}
      className={cn(
        "no-scrollbar supports-[animation-timeline:scroll()]:scroll-fade-y max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The row of a `ComboboxVirtualList` an item renders in: its index among the matches and how many
 * matches there are. `null` outside a virtual list, where an item adds nothing.
 */
const ComboboxVirtualRowContext = React.createContext<{ index: number; count: number } | null>(
  null,
);

/** The index of the option an `aria-activedescendant` names: Base UI ids them `<root id>-<index>`. */
function activeIndexOf(field: Element | undefined): number | undefined {
  const match = /-(\d+)$/.exec(field?.getAttribute("aria-activedescendant") ?? "");
  return match ? Number(match[1]) : undefined;
}

/** The rows rendered past each edge of the visible window, so a fast scroll shows no gap. */
const VIRTUAL_OVERSCAN = 6;

/** The height of a row before any is measured: `ComboboxItem`'s `min-h-7` at the default spacing. */
const VIRTUAL_ROW = 28;

/**
 * Experimental. It places rows with UI SDK's `createVirtualizer`, a beta held at an exact version,
 * so a minor release may change its props or `data-slot`s; the release's migration guide names any
 * such change.
 *
 * A `ComboboxList` that renders only the options in view, for a collection too large to render
 * whole (thousands of items) that the reader must still be able to scroll through. Give `Combobox`
 * a flat `items` array and `virtualized`, and give this part a function child that returns one
 * `ComboboxItem` per item, as `ComboboxList` takes. Each option is told its index and says where it
 * sits in the whole (`aria-posinset` of `aria-setsize`); the arrow keys reach every match, and the
 * highlighted one is scrolled into view and kept in the DOM. Each option sits in a positioned
 * `combobox-virtual-row` inside a `combobox-virtual-list-viewport` as tall as every row together.
 * Rows are measured as they render, so they may differ in height; a row not measured yet is guessed
 * as tall as the last one measured.
 *
 * When the reader narrows the list by typing, `limit` on a plain `ComboboxList` is simpler and
 * needs no virtualization. Groups are not supported here. Without `virtualized` on `Combobox`, the
 * arrow keys reach only the rows in the DOM. The highlight is read from the field's
 * `aria-activedescendant`, which Base UI writes as `<root id>-<index>`.
 *
 * @experimental
 */
function ComboboxVirtualList<Item = unknown>({
  children,
  estimateSize,
  ref,
  ...props
}: Omit<ComboboxPrimitive.List.Props, "children"> & {
  /**
   * Called for each row in view, with the matching item and its index among the matches. Return a
   * `ComboboxItem` with a `key`.
   */
  children: (item: Item, index: number) => React.ReactNode;
  /**
   * The height of a row before it is measured, in pixels. By default the height of the last row
   * measured. Pass it when the rows differ in height: a close guess keeps the scrollbar steady.
   */
  estimateSize?: number;
}) {
  const items = ComboboxPrimitive.useFilteredItems<Item>();
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const countRef = React.useRef(items.length);
  // Row heights, by index. Each row is measured by its layout height, which the popup's open
  // animation (a scale) does not change, as `getBoundingClientRect` would. A row not measured yet
  // is guessed: the caller's `estimateSize`, else the height last measured.
  const heightsRef = React.useRef(new Map<number, number>());
  const givenRef = React.useRef(estimateSize);
  const learnedRef = React.useRef<number | undefined>(undefined);
  // The rows in the DOM, and the index each one shows.
  const mountedRef = React.useRef(new Map<Element, number>());
  // The list's top padding, which sits in the scroller before the first row.
  const marginRef = React.useRef(0);
  // The highlighted option, kept rendered wherever the list scrolls, so `aria-activedescendant`
  // always names an element and Enter always finds the option to choose.
  const activeRef = React.useRef<number | undefined>(undefined);
  // The highlight last scrolled to. The scroll aimed with the heights known then, so it is aimed
  // again as the rows around it render and are measured.
  const aimRef = React.useRef<number | undefined>(undefined);
  const [virtual] = React.useState(() =>
    createVirtualizer({
      count: () => countRef.current,
      estimate: (index) =>
        heightsRef.current.get(index) ?? givenRef.current ?? learnedRef.current ?? VIRTUAL_ROW,
      overscan: VIRTUAL_OVERSCAN,
      keep: () => (activeRef.current === undefined ? [] : [activeRef.current]),
      get scrollMargin() {
        return marginRef.current;
      },
    }),
  );
  const rows = React.useSyncExternalStore(virtual.subscribe, virtual.items, virtual.items);
  const size = React.useSyncExternalStore(virtual.subscribe, virtual.size, virtual.size);

  React.useLayoutEffect(() => {
    if (givenRef.current === estimateSize) return;
    givenRef.current = estimateSize;
    virtual.refresh();
  }, [estimateSize, virtual]);

  const [resizes] = React.useState(() =>
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver((entries) => {
          const list = listRef.current;
          let changed = false;
          let shift = 0;
          for (const entry of entries) {
            const index = mountedRef.current.get(entry.target);
            const height =
              entry.borderBoxSize?.[0]?.blockSize ?? (entry.target as HTMLElement).offsetHeight;
            if (index === undefined || !height || heightsRef.current.get(index) === height) {
              continue;
            }
            const before = virtual.items().find((row) => row.index === index);
            // A row above the view that changes height would move what the reader is looking at;
            // the scroll moves with it instead.
            if (before && list && before.start + marginRef.current < list.scrollTop) {
              shift += height - before.size;
            }
            heightsRef.current.set(index, height);
            learnedRef.current = height;
            changed = true;
          }
          if (!changed) return;
          virtual.refresh();
          if (shift && list) list.scrollTop += shift;
        }),
  );
  React.useEffect(() => () => resizes?.disconnect(), [resizes]);
  const measure = React.useCallback(
    (index: number, el: HTMLElement | null) => {
      if (!el) return;
      mountedRef.current.set(el, index);
      resizes?.observe(el);
      return () => {
        mountedRef.current.delete(el);
        resizes?.unobserve(el);
      };
    },
    [resizes],
  );

  // New matches: a new count, the heights measured for the old ones forgotten, and, as Base UI does
  // for a list it renders whole, the scroller back at the top. Not on the first render, where the
  // highlight below decides where it is. Base UI can hand over a new array holding the same matches
  // (an inline `itemToStringLabel` and a re-render), which changes nothing here.
  const shownRef = React.useRef<readonly Item[] | undefined>(undefined);
  React.useLayoutEffect(() => {
    const previous = shownRef.current;
    shownRef.current = items;
    if (
      previous &&
      previous.length === items.length &&
      previous.every((item, index) => item === items[index])
    ) {
      return;
    }
    countRef.current = items.length;
    heightsRef.current.clear();
    const list = listRef.current;
    if (list) {
      // `ComboboxList` drops its padding while it is empty.
      marginRef.current = Number.parseFloat(getComputedStyle(list).paddingTop) || 0;
      if (previous) list.scrollTop = 0;
    }
    // A row kept in the DOM now shows another match; observing it again measures it afresh.
    for (const el of mountedRef.current.keys()) {
      resizes?.unobserve(el);
      resizes?.observe(el);
    }
    virtual.refresh();
  }, [items, resizes, virtual]);

  // Follow the highlight. Base UI moves it over every match, mounted or not, and says which through
  // the field's `aria-activedescendant`; a highlight the keyboard moved is scrolled into view, as
  // Base UI scrolls a list it renders whole. A highlight the pointer moved is already in view.
  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    marginRef.current = Number.parseFloat(getComputedStyle(list).paddingTop) || 0;
    const disconnect = virtual.connect(list);
    const field = fieldOf(list);
    let pointer = false;
    const follow = (scroll: boolean) => {
      const index = activeIndexOf(field);
      activeRef.current = index;
      aimRef.current = undefined;
      if (index !== undefined && scroll) {
        const before = list.scrollTop;
        virtual.scrollToIndex(index);
        if (list.scrollTop !== before) aimRef.current = index;
      }
      virtual.refresh();
    };
    follow(true);
    const observer = new MutationObserver(() => follow(!pointer));
    if (field) observer.observe(field, { attributeFilter: ["aria-activedescendant"] });
    const onPointer = () => {
      pointer = true;
    };
    // The reader scrolling the list themselves ends any aim at the highlight.
    const onScrollGesture = () => {
      aimRef.current = undefined;
    };
    const onKey = () => {
      pointer = false;
    };
    list.addEventListener("pointermove", onPointer);
    field?.addEventListener("keydown", onKey, true);
    for (const type of ["wheel", "touchstart", "pointerdown"]) {
      list.addEventListener(type, onScrollGesture, { passive: true });
    }
    return () => {
      observer.disconnect();
      list.removeEventListener("pointermove", onPointer);
      field?.removeEventListener("keydown", onKey, true);
      for (const type of ["wheel", "touchstart", "pointerdown"]) {
        list.removeEventListener(type, onScrollGesture);
      }
      disconnect();
    };
  }, [virtual]);

  // Aim again each time the rows change, as their heights arrive, until a scroll moves nothing.
  React.useLayoutEffect(() => {
    const index = aimRef.current;
    const list = listRef.current;
    if (index === undefined || !list || !rows.some((row) => row.index === index)) return;
    const before = list.scrollTop;
    virtual.scrollToIndex(index);
    if (list.scrollTop === before) aimRef.current = undefined;
  }, [rows, virtual]);

  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  return (
    <ComboboxList ref={setRef} data-slot="combobox-virtual-list" {...props}>
      <div
        data-slot="combobox-virtual-list-viewport"
        style={{ position: "relative", height: size }}
      >
        {rows.map((row) =>
          row.index < items.length ? (
            <ComboboxVirtualRow
              key={row.key}
              index={row.index}
              start={row.start}
              count={items.length}
              measure={measure}
            >
              {children(items[row.index], row.index)}
            </ComboboxVirtualRow>
          ) : null,
        )}
      </div>
    </ComboboxList>
  );
}

/** One placed row of a `ComboboxVirtualList`, measured as it renders and whenever it resizes. */
function ComboboxVirtualRow({
  index,
  start,
  count,
  measure,
  children,
}: {
  index: number;
  start: number;
  count: number;
  measure: (index: number, el: HTMLElement | null) => (() => void) | undefined;
  children: React.ReactNode;
}) {
  const measureRef = React.useCallback(
    (el: HTMLDivElement | null) => measure(index, el),
    [index, measure],
  );
  const context = React.useMemo(() => ({ index, count }), [index, count]);
  return (
    <div
      ref={measureRef}
      data-slot="combobox-virtual-row"
      style={{ position: "absolute", top: 0, insetInline: 0, transform: `translateY(${start}px)` }}
    >
      <ComboboxVirtualRowContext.Provider value={context}>
        {children}
      </ComboboxVirtualRowContext.Provider>
    </div>
  );
}

function ComboboxItem({ className, children, ...props }: ComboboxPrimitive.Item.Props) {
  // In a virtual list, only a window of the options is in the DOM, so each one says where it sits
  // in the whole (`aria-posinset` of `aria-setsize`) and hands Base UI its index. Props the caller
  // passes win.
  const row = React.useContext(ComboboxVirtualRowContext);
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      index={row?.index}
      aria-setsize={row?.count}
      aria-posinset={row ? row.index + 1 : undefined}
      className={cn(
        "relative flex min-h-7 w-full cursor-default items-center gap-2 rounded-[max(0px,var(--radius-surface)-4px)] px-2 py-1 text-xs/relaxed outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group data-slot="combobox-group" className={cn(className)} {...props} />
  );
}

function ComboboxLabel({ className, ...props }: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn("px-1.5 py-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

/**
 * The items of one group, read by a render function.
 * @virtual
 */
function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />;
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "hidden w-full justify-center py-2 text-center text-xs/relaxed text-muted-foreground group-data-empty/combobox-content:flex",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A polite live region for the state of an asynchronous list: "Searching...", "3 results", "No
 * results". Base UI keeps it mounted and announces when its text changes, so render it always and
 * change its children, never mount it only while it has something to say. Empty, it takes no
 * space; pass `className="sr-only"` to keep the text for screen readers only. Update the text once
 * the results settle, not on every keystroke.
 */
function ComboboxStatus({ className, ...props }: ComboboxPrimitive.Status.Props) {
  return (
    <ComboboxPrimitive.Status
      data-slot="combobox-status"
      className={cn(
        "px-2 py-2 text-center text-xs/relaxed text-muted-foreground empty:p-0",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxSeparator({ className, ...props }: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1 my-1 h-px bg-border/50", className)}
      {...props}
    />
  );
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> & ComboboxPrimitive.Chips.Props) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      className={cn(
        "flex min-h-7 flex-wrap items-center gap-1 rounded-control border border-input bg-input/20 bg-clip-padding px-2 py-0.5 text-xs/relaxed transition-colors hover:not-focus-within:not-has-aria-invalid:field-hover focus-within:border-focus-edge focus-within:focus-ring-field has-aria-invalid:border-destructive has-aria-invalid:focus-within:ring-3 has-aria-invalid:focus-within:ring-destructive/30 has-data-[slot=combobox-chip]:px-1 dark:bg-input/30 dark:has-aria-invalid:border-destructive/50",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  removeLabel,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  /** Shows the button that removes the chip from the selection. */
  showRemove?: boolean;
  /**
   * The accessible name of the remove button. It defaults to "Remove" followed by the chip's
   * text when that is a string; write the whole name to translate it: `Quitar Manzana`.
   */
  removeLabel?: string;
}) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        "flex h-[calc(--spacing(4.75))] w-fit items-center justify-center gap-1 rounded-mark bg-muted-foreground/10 px-1.5 text-xs/relaxed font-medium whitespace-nowrap text-foreground has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pr-0",
        className,
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          render={<Button variant="ghost" size="icon-xs" />}
          className="-ml-1 rounded-[max(0px,var(--radius-mark)-2px)] opacity-50 hover:opacity-100"
          data-slot="combobox-chip-remove"
          aria-label={
            removeLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove")
          }
        >
          <XIcon className="pointer-events-none" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  );
}

function ComboboxChipsInput({ className, ...props }: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("min-w-16 flex-1 outline-none", className)}
      {...props}
    />
  );
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null);
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxVirtualList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxStatus,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
};
