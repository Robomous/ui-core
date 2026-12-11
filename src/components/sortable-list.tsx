"use client";

/**
 * SortableList: a list the reader puts in order, by dragging an item or by
 * moving it with the keyboard. The interaction is `src/behaviors/sortable-list.ts`
 * (UI SDK's createReorder); this file is the Robomous part: the API, the anatomy,
 * the roles and the look.
 */
import * as React from "react";
import type { ChangeDetails, ReorderMessage } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { GripVerticalIcon, XIcon } from "lucide-react";

import { cn } from "cn";
import { sortableList } from "../behaviors/sortable-list.js";
import { buttonVariants } from "./button.js";

const { Root, Item, Handle, Remove } = createParts(sortableList, {
  root: "ul",
  item: "li",
  handle: "button",
  remove: "button",
});

/** Why the order changed: a pointer drag, or a move with the keyboard. */
type SortableListChangeReason = "drag" | "keyboard";

/** What `onValueChange` receives beside the new order. */
interface SortableListChangeDetails {
  reason: SortableListChangeReason;
}

/** One step a screen reader hears, for `announce` to put into words. */
interface SortableListAnnouncement {
  type: "grab" | "move" | "drop" | "cancel";
  /** The item's name: `itemLabel(value)`, or its text. */
  label: string;
  /** Where it is now, from 1. */
  position: number;
  /** How many items the list has. */
  total: number;
}

const DEFAULT_INSTRUCTIONS =
  "To reorder, press Space to pick an item up, the arrow keys to move it, and Space again to " +
  "drop it. Press Escape to cancel.";

interface SortableListContextValue {
  handle: boolean;
  disabled: boolean;
  instructionsId: string;
}

type ItemElement = React.ReactElement<{ value: string }>;

/** The list's items: its children with a string `value`, Fragments opened. */
function collectItems(children: React.ReactNode): ItemElement[] {
  return React.Children.toArray(children).flatMap((child): ItemElement[] => {
    if (!React.isValidElement<{ value?: unknown; children?: React.ReactNode }>(child)) return [];
    if (child.type === React.Fragment) return collectItems(child.props.children);
    return typeof child.props.value === "string" ? [child as ItemElement] : [];
  });
}

/**
 * `order` made to match the items that exist: keys with no item are dropped,
 * and items the order does not name are appended, in the order they are given.
 */
function reconcile(order: readonly string[], keys: readonly string[]): string[] {
  const present = new Set(keys);
  const kept = order.filter((key) => present.has(key));
  const named = new Set(kept);
  return [...kept, ...keys.filter((key) => !named.has(key))];
}

const sameOrder = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((key, index) => key === b[index]);

const SortableListContext = React.createContext<SortableListContextValue | null>(null);

function useSortableList(part: string): SortableListContextValue {
  const context = React.useContext(SortableListContext);
  if (!context) throw new Error(`${part} must be inside a SortableList.`);
  return context;
}

/**
 * Experimental. It rests on UI SDK, a beta held at an exact version, so a minor
 * release may change its parts, props or `data-slot`s; the release's migration
 * guide names any such change.
 *
 * A list whose order the reader changes: drag an item, or focus it, press
 * Space, move it with the arrows and press Space again. Each item is a
 * `SortableListItem` with a stable, unique `value`, written as a child of the
 * list (directly or inside a Fragment): a child without a string `value` prop,
 * such as a component that wraps an item, is not rendered. The list
 * renders them in the order `value` (or `defaultValue`) gives, and asks for a
 * new order through `onValueChange` once per move. An item the order leaves
 * out goes at the end, and a key with no item is ignored, so adding or
 * removing an item just works. Name it with `aria-label` or `aria-labelledby`.
 *
 * The item itself is what moves: picked up, it lifts and follows the pointer,
 * the others spring out of its way, and let go it settles into its place.
 * Under reduced motion nothing springs.
 *
 * An item can hold no button or link of its own unless the list has `handle`:
 * then the list is a grid, each item a row, its `SortableListHandle` is what
 * the reader drags and moves, and a `SortableListRemove` may remove it.
 *
 * @experimental
 */
function SortableList({
  value,
  defaultValue,
  onValueChange,
  orientation = "vertical",
  handle = false,
  disabled = false,
  itemLabel,
  announce,
  instructions,
  roleDescription,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"ul">, "children" | "defaultValue" | "onChange" | "role"> &
  ({ "aria-label": string } | { "aria-labelledby": string }) & {
    /** The order, as the items' `value`s. Pass it with `onValueChange` to control the list. */
    value?: string[];
    /** The starting order of an uncontrolled list. */
    defaultValue?: string[];
    /** Called once per move, when the item is dropped, with the new order and why. */
    onValueChange?: (value: string[], details: SortableListChangeDetails) => void;
    /**
     * Which way the items run: `horizontal` moves them with Left and Right. For
     * the default shape; a list with `handle` is a grid whose rows run down.
     */
    orientation?: "vertical" | "horizontal";
    /**
     * Drag and move items by their `SortableListHandle` instead of the whole
     * item. The list becomes a grid of rows, one tab stop, so a row can also
     * hold a `SortableListRemove`.
     */
    handle?: boolean;
    /** Keeps every item in place, as `disabled` on each item does. */
    disabled?: boolean;
    /** The name a screen reader hears for an item, when its text says more than its name. */
    itemLabel?: (value: string) => string | undefined;
    /**
     * Puts a step into words for a screen reader. Return `undefined` for the
     * English default, or `""` to say nothing. Use it to translate.
     */
    announce?: (announcement: SortableListAnnouncement) => string | undefined;
    /**
     * How to reorder from the keyboard, read with each item (or handle). An
     * English sentence by default: "To reorder, press Space to pick an item up…".
     */
    instructions?: string;
    /**
     * What a screen reader calls the list and its items, in place of "sortable
     * list" and "sortable item". Translate it with `instructions` and `announce`.
     * The default shape only: a list with `handle` is read as a grid of rows.
     */
    roleDescription?: { list?: string; item?: string };
    children: React.ReactNode;
  }) {
  const instructionsId = React.useId();
  const context = React.useMemo(
    () => ({ handle, disabled, instructionsId }),
    [handle, disabled, instructionsId],
  );
  const items = collectItems(children);
  const keys = items.map((item) => item.props.value);

  // The behaviour keeps whatever order it is given, so the list always passes
  // one that names exactly the items it has: the caller's `value`, or its own.
  const [own, setOwn] = React.useState(() => defaultValue ?? keys);
  const proposed = reconcile(value ?? own, keys);
  const previous = React.useRef(proposed);
  const order = sameOrder(previous.current, proposed) ? previous.current : proposed;
  React.useEffect(() => {
    previous.current = order;
  });

  return (
    <SortableListContext.Provider value={context}>
      <Root
        data-slot="sortable-list"
        value={order}
        onValueChange={(next: string[], details: ChangeDetails) => {
          if (value === undefined) setOwn(next);
          // UI SDK's reasons are "drag", "move-key" and "imperative"; nothing
          // here moves an item from code, so a change is a drag or a key.
          onValueChange?.(next, { reason: details.reason === "drag" ? "drag" : "keyboard" });
        }}
        orientation={orientation}
        handle={handle}
        label={itemLabel}
        message={
          announce &&
          ((message: ReorderMessage) =>
            announce({
              type: message.type,
              label: message.label,
              position: message.position,
              total: message.total,
            }))
        }
        roleDescription={roleDescription}
        aria-disabled={disabled && !handle ? true : undefined}
        data-disabled={disabled ? "" : undefined}
        // A drag that starts on an item must not also drag a Drawer around it.
        data-vaul-no-drag=""
        className={cn(
          // Positioned, so a removed item's exit is drawn where the item was.
          "relative flex flex-col gap-1.5 rounded-lg outline-none data-horizontal:flex-row data-horizontal:flex-wrap",
          // A grid whose last row was removed holds the focus that row had: show it.
          handle && "empty:min-h-9 focus-visible:focus-ring",
          className,
        )}
        {...props}
      >
        {({ order: shown }: { order: string[] }) =>
          shown.flatMap((key) => {
            const item = items.find((candidate) => candidate.props.value === key);
            return item ? [<React.Fragment key={key}>{item}</React.Fragment>] : [];
          })
        }
      </Root>
      <span id={instructionsId} className="sr-only">
        {instructions ?? DEFAULT_INSTRUCTIONS}
      </span>
    </SortableListContext.Provider>
  );
}

/**
 * A row's children as grid cells: a handle and a remove button are cells of
 * their own, and everything between them shares one cell, so the row reads
 * as a row and its text as a cell.
 */
function rowCells(children: React.ReactNode) {
  const cells: React.ReactNode[] = [];
  let content: React.ReactNode[] = [];
  const flush = () => {
    if (content.length === 0) return;
    cells.push(
      <div
        key={`content-${cells.length}`}
        role="gridcell"
        data-slot="sortable-list-item-content"
        className="flex min-w-0 flex-1 items-center gap-2"
      >
        {content}
      </div>,
    );
    content = [];
  };
  for (const child of React.Children.toArray(children)) {
    if (React.isValidElement(child) && CELL_PARTS.has(child.type)) {
      flush();
      cells.push(child);
    } else content.push(child);
  }
  flush();
  return cells;
}

/**
 * One entry of a SortableList. `value` is its stable key, the string the order
 * is made of; `disabled` keeps it in place (it can't be picked up, the others
 * move past it). Without `handle` on the list, the whole item is what the
 * reader drags and moves, so it holds text, icons or a Badge, never a control.
 * With `handle`, it is a row: its `SortableListHandle` and `SortableListRemove`
 * are cells of their own, written as its direct children, and the rest of what
 * it holds shares the cell between them. That cell is read, not reached by
 * the arrows, so it holds no control of its own.
 */
function SortableListItem({
  value,
  disabled,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"li">, "value" | "role"> & {
  /** The item's stable key: one of the list's `value`s. */
  value: string;
  /** Keeps the item in place: it can't be picked up, and the others move past it. */
  disabled?: boolean;
}) {
  const { handle, disabled: listDisabled, instructionsId } = useSortableList("SortableListItem");
  return (
    <Item
      data-slot="sortable-list-item"
      value={value}
      disabled={disabled || listDisabled}
      aria-describedby={handle ? undefined : instructionsId}
      className={cn(
        "relative flex min-h-9 items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-sm text-card-foreground outline-none",
        "focus-visible:border-ring focus-visible:focus-ring",
        // Picked up, the item lifts: a little larger, with a shadow, above the others.
        "transition-[scale,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "data-moving:z-10 data-moving:scale-[1.02] data-moving:border-ring data-moving:shadow-lg",
        // Under a pointer, the item follows it 1:1, the list's scroll made up
        // for: its translate never transitions.
        "data-dragging:translate-x-[calc(var(--drag-x,0px)_+_var(--drag-scroll-x,0px))] data-dragging:translate-y-[calc(var(--drag-y,0px)_+_var(--drag-scroll-y,0px))]",
        "data-disabled:opacity-50",
        handle
          ? "py-1 pr-1.5 pl-1"
          : "cursor-grab touch-none select-none data-disabled:cursor-not-allowed data-disabled:touch-auto data-dragging:cursor-grabbing",
        className,
      )}
      {...props}
    >
      {handle ? rowCells(children) : children}
    </Item>
  );
}

/**
 * The grip a reader drags an item by, in a SortableList with `handle`: the
 * first cell of its row. It is a button, so it needs a name that says which
 * item it moves: `aria-label="Reorder Mosaic"`. It is disabled with its item,
 * never on its own, so it stays focusable and says why it does nothing.
 */
function SortableListHandle({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"button">, "type" | "value" | "disabled"> & {
  /** Names the item it moves: `Reorder Mosaic`. */
  "aria-label": string;
}) {
  const { instructionsId } = useSortableList("SortableListHandle");
  return (
    <div role="gridcell" data-slot="sortable-list-cell" className="flex shrink-0">
      <Handle
        data-slot="sortable-list-handle"
        aria-describedby={instructionsId}
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon-lg" }),
          // A disabled item already fades to half; the grip fades with it, not twice.
          "cursor-grab touch-none text-muted-foreground select-none data-moving:cursor-grabbing data-moving:text-foreground aria-disabled:cursor-not-allowed aria-disabled:touch-auto",
          className,
        )}
        {...props}
      >
        {children ?? <GripVerticalIcon aria-hidden />}
      </Handle>
    </div>
  );
}

/**
 * The round × that removes its row, in a SortableList with `handle`: the last
 * cell of the row. The list does not own its items, so `onClick` takes the
 * item out of the order you render. The list gives the button its place in
 * the grid: the arrows reach it, Delete on any cell of its row presses it, and
 * when its row goes, focus moves to the row now in its place while the row
 * fades out above the others closing the gap. It needs a name that says which
 * item it removes: `aria-label="Remove Mosaic"`.
 */
function SortableListRemove({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"button">, "type" | "value"> & {
  /** Names the item it removes: `Remove Mosaic`. */
  "aria-label": string;
}) {
  const { handle } = useSortableList("SortableListRemove");
  if (!handle) throw new Error("SortableListRemove needs `handle` on its SortableList.");
  return (
    <div role="gridcell" data-slot="sortable-list-cell" className="flex shrink-0">
      <Remove
        data-slot="sortable-list-remove"
        className={cn(
          buttonVariants({ variant: "outline", size: "icon" }),
          "rounded-full text-muted-foreground",
          className,
        )}
        {...props}
      >
        {children ?? <XIcon aria-hidden />}
      </Remove>
    </div>
  );
}

/** The parts that are cells of their own in a row. */
const CELL_PARTS = new Set<unknown>([SortableListHandle, SortableListRemove]);

export { SortableList, SortableListHandle, SortableListItem, SortableListRemove };
export type { SortableListAnnouncement, SortableListChangeDetails, SortableListChangeReason };
