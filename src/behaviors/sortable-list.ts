/**
 * The interaction of a list whose order the reader changes: the first behaviour
 * in this package built on UI SDK (`@ui-sdk/core`), because no Radix, Base UI,
 * cmdk or vaul primitive reorders (ADR 0001, section 2). It holds the state, the
 * keys, the pointer drag, focus and the ARIA, and no styling. SortableList
 * (`src/components/sortable-list.tsx`) renders it.
 *
 * The order is an array of item keys and is the only source of truth: with
 * `value` the caller owns it, and a drop asks for the new order through
 * `onValueChange`, once per move.
 *
 * - **Keyboard.** Space or Enter picks the focused item up, the arrows, Home
 *   and End move it, and Space or Enter drops it. Escape puts it back, and so
 *   does Tab, which then moves on. Before an item is picked up, the arrows,
 *   Home and End move focus (one tab stop for the list) and typing a letter
 *   jumps to the item whose name starts with it, as a listbox does.
 * - **Pointer.** A press becomes a drag after 3px. A copy of the item
 *   (`data-drag-preview`, above the page and inert) follows the pointer, while
 *   the item itself, marked `data-dragging`, shows where it would drop. Near
 *   the edge of anything that scrolls, the drag scrolls it, so a long list in a
 *   ScrollArea can be reordered end to end and nothing clips the copy.
 * - **Focus** stays on the moved item, even though React re-renders it.
 * - **Announcements** tell a screen reader each pickup, step, drop and cancel,
 *   in sentences that `message` can reword (and translate).
 * - **Disabled items** can be focused but not picked up; the others move past
 *   them.
 *
 * Two shapes. By default the list is a `listbox` of `option`s, each item takes
 * the keys and the press, and an item must hold no controls of its own (an
 * option can't contain interactive content). With `handle`, the list is a plain
 * `list`, each item a `listitem` that may hold controls, and a `handle` part (a
 * button) in each item takes the keys and the press instead.
 */
import {
  createChange,
  createReorder,
  createRovingFocus,
  createTypeahead,
  definePrimitive,
  isTypeaheadKey,
  labelOf,
  reorderMessage,
  type ChangeDetails,
  type ReorderDraft,
  type ReorderMessage,
} from "@ui-sdk/core";

export interface SortableListOptions {
  /** The order, as item keys. Pass it with `onValueChange` to control the list. */
  value?: string[];
  /** The starting order of an uncontrolled list. */
  defaultValue?: string[];
  /** Called once per move, on drop, with the new order. */
  onValueChange?: (value: string[], details: ChangeDetails) => void;
  /** Which way the items run, and so which arrows move them. */
  orientation?: "vertical" | "horizontal";
  /** Drag and move items by a handle button instead of the whole item. */
  handle?: boolean;
  /** The name a screen reader hears for an item; its text when left out. */
  label?: (key: string) => string | undefined;
  /**
   * Rewords an announcement; `reorderMessage(message)` is the English default,
   * used when this returns `undefined`. An empty string announces nothing.
   */
  message?: (message: ReorderMessage) => string | undefined;
  /** What a screen reader calls the list and its items; "sortable list" and "sortable item". */
  roleDescription?: { list?: string; item?: string };
}

/**
 * The order after moving the item at `from` to `to`, both indexes into `keys`.
 * A move that leaves it where it was, or names no item, returns the same order.
 */
export function moveItem(keys: readonly string[], from: number, to: number): string[] {
  const next = [...keys];
  if (from < 0 || from >= next.length || from === to) return next;
  const [moved] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, moved!);
  return next;
}

const sortableList = definePrimitive({
  name: "sortable-list",
  options: {
    value: "list",
    defaultValue: "list",
    onValueChange: "callback",
    orientation: "string",
    handle: "boolean",
    label: "value",
    message: "value",
    roleDescription: "value",
  },
  controlled: ["value"],
  state: (options: SortableListOptions) => ({
    value: options.value ?? options.defaultValue ?? [],
    focused: null as string | null,
    moving: null as ReorderDraft | null,
  }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const change = createChange(context);
    const orientation = () => context.options().orientation ?? "vertical";
    const isDisabled = (props: unknown) => Boolean((props as { disabled?: boolean }).disabled);
    const roving = createRovingFocus(context, {
      slot: "item",
      key: "focused",
      orientation,
      disabled: (item) => isDisabled(item.props),
    });
    const reorder = createReorder(context, {
      slot: "item",
      key: "value",
      draft: "moving",
      // A horizontal list wraps into rows, so a drop is placed as in a grid:
      // by row, then by column. Focus still moves along the row.
      orientation: () => (orientation() === "horizontal" ? "grid" : "vertical"),
      preview: true,
      set: (value, details) => change("value", value, details),
      disabled: (item) => isDisabled(item.props),
      label: (key) => context.options().label?.(key),
      message: (message) => context.options().message?.(message) ?? reorderMessage(message),
    });
    const typeahead = createTypeahead();

    return {
      roving,
      reorder,
      /** Whether a handle part, not the item, takes the keys and the press. */
      handle: () => Boolean(context.options().handle),
      orientation,
      roleDescription: (part: "list" | "item") =>
        context.options().roleDescription?.[part] ??
        (part === "list" ? "sortable list" : "sortable item"),
      /** An item's keys when it takes them itself: reorder, then focus, then typeahead. */
      keydown(event: KeyboardEvent, el: HTMLElement, key: string) {
        if (reorder.keydown(event, key) || roving.keydown(event, el)) return;
        if (event.defaultPrevented || !isTypeaheadKey(event)) return;
        if (event.key === " " && typeahead.active()) event.preventDefault();
        const items = roving.items();
        const index = typeahead(
          event.key,
          items.map((item) => labelOf(item.el)),
          items.findIndex((item) => item.el === el),
        );
        if (index !== -1) roving.focus(items[index]!.key);
      },
    };
  },
  slots: (slot) => ({
    root: slot<Record<never, never>, { order: string[] }>({
      attrs: (_state, part) => {
        const handle = part.api.handle();
        const orientation = part.api.orientation();
        return {
          role: handle ? "list" : "listbox",
          "aria-roledescription": handle ? undefined : part.api.roleDescription("list"),
          "aria-orientation": !handle && orientation === "horizontal" ? "horizontal" : undefined,
          "data-orientation": orientation,
        };
      },
      state: (state, { api }) => ({ order: api.reorder.order(state) }),
    }),
    item: slot<{ value: string; disabled?: boolean }, { moving: boolean; dragging: boolean }>({
      props: { value: "string", disabled: "boolean" },
      attrs: (state, part) => {
        const moving = part.api.reorder.moving(state, part.key);
        const dragging = part.api.reorder.dragging(state, part.key);
        const disabled = Boolean(part.props.disabled);
        const common = {
          "data-moving": moving ? "" : undefined,
          "data-dragging": dragging ? "" : undefined,
          "data-disabled": disabled ? "" : undefined,
        };
        if (part.api.handle()) return { role: "listitem", ...common };
        return {
          role: "option",
          "aria-roledescription": part.api.roleDescription("item"),
          "aria-selected": String(moving),
          "aria-disabled": disabled ? "true" : undefined,
          tabindex: part.api.roving.tabIndex(state, part),
          ...common,
        };
      },
      state: (state, part) => ({
        moving: part.api.reorder.moving(state, part.key),
        dragging: part.api.reorder.dragging(state, part.key),
      }),
      on: {
        keydown: (event, { el, api, key }) => {
          if (!api.handle() && el) api.keydown(event, el, key);
        },
        pointerdown: (event, { api, key }) => {
          if (!api.handle()) api.reorder.pointerdown(event, key);
        },
      },
      bind: (el, part) => {
        if (part.api.handle()) return part.api.reorder.bind(el, part);
        const cleanups = [part.api.roving.bind(el, part), part.api.reorder.bind(el, part)];
        return () => cleanups.forEach((cleanup) => cleanup());
      },
    }),
    // `value` and `disabled` come from the enclosing item; the schema below
    // requires the item, so a handle outside one throws.
    handle: slot<{ value?: string; disabled?: boolean }>({
      props: {
        value: { kind: "string", from: "item", required: true },
        disabled: { kind: "boolean", from: "item" },
      },
      attrs: (state, part) => ({
        type: "button",
        "aria-pressed": undefined,
        "aria-disabled": part.props.disabled ? "true" : undefined,
        "data-moving": part.api.reorder.moving(state, part.key) ? "" : undefined,
      }),
      on: {
        keydown: (event, { api, key }) => {
          api.reorder.keydown(event, key);
        },
        pointerdown: (event, { api, key }) => api.reorder.pointerdown(event, key),
      },
    }),
  }),
});

export { sortableList };
