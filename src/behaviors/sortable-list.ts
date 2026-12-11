/**
 * The interaction of a list whose order the reader changes: the first behaviour
 * in this package built on UI SDK (`@ui-sdk/core`), because no Radix, Base UI,
 * cmdk or vaul primitive reorders (ADR 0001, section 2). It holds the state, the
 * keys, the pointer drag, focus, the ARIA and the motion, and no styling.
 * SortableList (`src/components/sortable-list.tsx`) renders it.
 *
 * The order is an array of item keys and is the only source of truth: with
 * `value` the caller owns it, and a drop asks for the new order through
 * `onValueChange`, once per move.
 *
 * - **Keyboard.** Space or Enter picks the focused item up, the arrows, Home
 *   and End move it, and Space or Enter drops it. Escape puts it back, and so
 *   does Tab, which then moves on.
 * - **Pointer.** A press becomes a drag after 3px (UI SDK's `createReorder`
 *   without a preview), and the item itself, marked `data-dragging`, is drawn
 *   under the pointer through `--drag-follow-x` and `--drag-follow-y`: one to
 *   one inside the list, at a fifth of the pointer past its ends. Near the edge
 *   of anything that scrolls, the drag scrolls it, and the item keeps up.
 * - **Motion** (`./reorder-motion.ts`). Whenever the items change places, each
 *   one springs from where it was drawn to its new place; a dropped item settles
 *   from where the pointer left it with a small overshoot; a removed item fades
 *   out above the others closing the gap. Nothing springs under reduced motion.
 * - **Focus** stays on the moved item, even though React re-renders it, and
 *   moves to a neighbour when the focused item is removed.
 * - **Announcements** tell a screen reader each pickup, step, drop and cancel,
 *   through the polite live region, in sentences that `message` can reword.
 * - **Disabled items** can be focused but not picked up; the others move past
 *   them.
 *
 * Two shapes. By default the list is a `listbox` of `option`s, each item takes
 * the keys and the press, and an item must hold no controls of its own (an
 * option can't contain interactive content). Before an item is picked up, the
 * arrows, Home and End move focus (one tab stop) and typing a letter jumps to
 * the item whose name starts with it. With `handle`, the list is a `grid` of
 * `row`s, following the APG grid pattern: a `handle` part (a button) takes the
 * press and the reorder keys, and an optional `remove` part (a button) removes
 * its row. The grid is one tab stop: Up and Down move between rows, Left and
 * Right between a row's handle and its remove button, and Delete presses the
 * row's remove button.
 */
import {
  announce,
  createAutoScroll,
  createChange,
  createReorder,
  createRovingFocus,
  createTypeahead,
  definePrimitive,
  isRTL,
  isTypeaheadKey,
  labelOf,
  reorderMessage,
  type ChangeDetails,
  type ReorderDraft,
  type ReorderMessage,
} from "@ui-sdk/core";

import { createFlip, exitCopy, type Point } from "./reorder-motion.js";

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

/** A cell of a row, in the grid a list with `handle` is: its handle, or its remove button. */
type Column = "handle" | "remove";

/** The cell that holds the grid's tab stop. */
interface Cell {
  key: string;
  col: Column;
}

/** Where a press landed, in viewport pixels: a drag draws its item from there. */
interface Press {
  key: string;
  x: number;
  y: number;
}

/**
 * The index a pointer at `point` drops into, among the items that aren't
 * moving: by their middles along a line, or, in a list that wraps, by row and
 * then by column. The same rule as `createReorder` uses for a pointer move.
 */
function dropIndex(rects: readonly DOMRect[], point: Point, wraps: boolean, reversed: boolean) {
  let index = 0;
  for (const rect of rects) {
    if (wraps) {
      const middle = (rect.left + rect.right) / 2;
      const passed = reversed ? point.x < middle : point.x > middle;
      if (point.y > rect.bottom || (point.y >= rect.top && passed)) index++;
    } else if (rect.top + rect.height / 2 < point.y) index++;
  }
  return index;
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
    cell: null as Cell | null,
  }),
  sync: (options) => (options.value === undefined ? {} : { value: options.value }),
  api: (context) => {
    const { store } = context;
    const change = createChange(context);
    const orientation = () => context.options().orientation ?? "vertical";
    const handle = () => Boolean(context.options().handle);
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
      // The item itself follows the pointer, so the others can make room for it.
      preview: false,
      set: (value, details) => change("value", value, details),
      disabled: (item) => isDisabled(item.props),
      label: (key) => context.options().label?.(key),
      message: (message) => {
        const text = context.options().message?.(message) ?? reorderMessage(message);
        // Each new place is read once the reader pauses, not over what they hear.
        announce(text, { priority: "polite" });
        return "";
      },
    });
    const typeahead = createTypeahead();

    /** The bound items, by key, and the key of each item element, kept after it leaves. */
    const items = new Map<string, HTMLElement>();
    const keyOf = new WeakMap<HTMLElement, string>();
    /** The bound cells of each row, in a list with `handle`. */
    const cells = new Map<string, Partial<Record<Column, HTMLElement>>>();
    const draft = () => store.get().moving;
    const rows = () => reorder.order(store.get());
    let press: Press | undefined;
    /** The cell focused last: when its row is removed, focus goes to that cell of a neighbour. */
    let entered: Cell | undefined;

    /** Focuses a row's cell, or its handle when it has no such cell. */
    function focusCell(key: string, col: Column) {
      const row = cells.get(key);
      const el = row?.[col] ?? row?.handle;
      el?.focus();
      return Boolean(el);
    }

    const grid = {
      /** `"0"` for the cell that holds the tab stop, else `"-1"`: the last one focused, else the first handle. */
      tabIndex(state: ReturnType<typeof store.get>, key: string, col: Column): "0" | "-1" {
        const order = reorder.order(state);
        const active: Cell | null =
          state.cell && order.includes(state.cell.key)
            ? state.cell
            : order[0] === undefined
              ? null
              : { key: order[0], col: "handle" };
        return active?.key === key && active.col === col ? "0" : "-1";
      },
      /** A cell took focus: it holds the tab stop now. */
      enter(key: string, col: Column) {
        entered = { key, col };
        const cell = store.get().cell;
        if (cell?.key !== key || cell.col !== col) store.set({ cell: { key, col } });
      },
      /** Moves focus between cells, or presses the row's remove button, and returns whether it did. */
      keydown(event: KeyboardEvent, el: HTMLElement | undefined, key: string, col: Column) {
        if (event.defaultPrevented || event.altKey || event.shiftKey || draft()) return false;
        const mod = event.ctrlKey || event.metaKey;
        const order = rows();
        const index = order.indexOf(key);
        let next: Cell | undefined;
        if (event.key === "Delete" || event.key === "Backspace") {
          const remove = cells.get(key)?.remove;
          if (mod || !remove) return false;
          event.preventDefault();
          remove.click();
          return true;
        }
        if (event.key === "Home" || event.key === "End") {
          const first = event.key === "Home";
          const row = mod ? (first ? order[0] : order[order.length - 1]) : key;
          if (row !== undefined) next = { key: row, col: first ? "handle" : "remove" };
        } else if (mod) {
          return false;
        } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          const row = order[index + (event.key === "ArrowUp" ? -1 : 1)];
          if (row !== undefined) next = { key: row, col };
        } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          const forward = (event.key === "ArrowRight") !== Boolean(el && isRTL(el));
          next = { key, col: forward ? "remove" : "handle" };
        } else {
          return false;
        }
        event.preventDefault();
        if (next) focusCell(next.key, next.col);
        return true;
      },
      bind(el: HTMLElement, key: string, col: Column) {
        const row = cells.get(key) ?? {};
        row[col] = el;
        cells.set(key, row);
        return () => {
          const now = cells.get(key);
          if (now?.[col] === el) delete now[col];
          if (now && !now.handle && !now.remove) cells.delete(key);
          // A remove button that goes away hands the tab stop back to its handle.
          const cell = store.get().cell;
          if (col === "remove" && cell?.key === key && cell.col === "remove") {
            store.set({ cell: { key, col: "handle" } });
          }
        };
      },
    };

    /**
     * The motion of the list, bound to its root element: FLIP whenever the
     * items change places, the landing of a dropped item, the exit of a
     * removed one, the scroll near an edge during a drag, and focus that
     * leaves with a removed item.
     */
    function bindRoot(root: HTMLElement) {
      const doc = root.ownerDocument;
      const view = doc.defaultView;
      const flip = createFlip(root, {
        items: () => items.values(),
        // The item a pointer carries is drawn under the pointer, not by FLIP.
        skip: (el) => {
          const current = draft();
          const key = keyOf.get(el);
          return Boolean(current?.pointer && key !== undefined && current.keys.includes(key));
        },
      });
      flip.snapshot();
      /** The order the page showed at the last play, for the neighbour of a removed item. */
      let shown = rows();
      let landing: { el: HTMLElement; from: Point } | undefined;
      const play = () => {
        flip.play({ settle: landing });
        landing = undefined;
      };

      /** Focus went with a removed item: give it to the item now in its place, or the one before. */
      function refocus(removed: string[], before: string[]) {
        const active = doc.activeElement;
        if (!focusWithin || (active && active !== doc.body && active.isConnected)) return;
        const lost = handle() ? entered?.key : store.get().focused;
        if (lost === undefined || lost === null || !removed.includes(lost)) return;
        const order = rows();
        const at = before.indexOf(lost);
        const next =
          before.slice(at + 1).find((key) => order.includes(key)) ??
          before
            .slice(0, Math.max(0, at))
            .reverse()
            .find((key) => order.includes(key));
        if (next === undefined) root.focus();
        else if (handle()) focusCell(next, entered?.col ?? "handle");
        else roving.focus(next);
      }

      // React renders the items, so the motion watches the list: a new order, an
      // item added or removed, is a change to its children, seen before the paint.
      const observer = new MutationObserver((records) => {
        const removed: HTMLElement[] = [];
        for (const record of records) {
          for (const node of record.removedNodes) {
            if (node instanceof HTMLElement && !node.isConnected && keyOf.has(node)) {
              removed.push(node);
            }
          }
        }
        for (const el of removed) {
          const place = flip.lastPlace(el);
          if (place) exitCopy(el, place, root);
        }
        play();
        const before = shown;
        shown = rows();
        if (removed.length)
          refocus(
            removed.map((el) => keyOf.get(el)!),
            before,
          );
      });
      observer.observe(root, { childList: true });
      // A layout that changes without a new order (a wider page, a font that
      // loads) is the new starting point of the next move.
      const resize = view?.ResizeObserver ? new view.ResizeObserver(() => flip.snapshot()) : null;
      resize?.observe(root);

      /**
       * Follows a pointer drag of `key`. The item is drawn under the pointer
       * through `--drag-follow-x` and `--drag-follow-y`, one to one inside the
       * list and at a fifth of the pointer past its ends, so it resists rather
       * than stops, and never pushes a scroller's content further. Near a
       * scroller's edge the drag scrolls it, and the item keeps up.
       */
      function follow(key: string) {
        const el = items.get(key);
        const origin = root.getBoundingClientRect();
        const scrolled = { left: root.scrollLeft, top: root.scrollTop };
        const start = { left: el?.offsetLeft ?? 0, top: el?.offsetTop ?? 0 };
        const pressed = press?.key === key ? { x: press.x, y: press.y } : undefined;
        let pointer = pressed;
        let drawing = 0;

        /** Where to draw the item now, against where the layout puts it. */
        const place = () => {
          drawing = 0;
          if (!el || !pointer || !pressed) return;
          // The list scrolled under the item, inside a scroller around it or
          // within itself: the pointer is that much further into the list.
          const now = root.getBoundingClientRect();
          const scrollX = origin.left - now.left + root.scrollLeft - scrolled.left;
          const scrollY = origin.top - now.top + root.scrollTop - scrolled.top;
          let x = pointer.x - pressed.x + scrollX - (el.offsetLeft - start.left);
          let y = pointer.y - pressed.y + scrollY - (el.offsetTop - start.top);
          // The box the items fill, in the list's layout.
          let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
          for (const item of items.values()) {
            if (!item.isConnected) continue;
            left = Math.min(left, item.offsetLeft);
            top = Math.min(top, item.offsetTop);
            right = Math.max(right, item.offsetLeft + item.offsetWidth);
            bottom = Math.max(bottom, item.offsetTop + item.offsetHeight);
          }
          const resist = (at: number, low: number, high: number) =>
            at < low ? (low - at) * 0.8 : at > high ? (high - at) * 0.8 : 0;
          x += resist(el.offsetLeft + x, left, right - el.offsetWidth);
          y += resist(el.offsetTop + y, top, bottom - el.offsetHeight);
          el.style.setProperty("--drag-follow-x", `${x}px`);
          el.style.setProperty("--drag-follow-y", `${y}px`);
        };
        const schedule = () => {
          if (view && !drawing) drawing = view.requestAnimationFrame(place);
        };

        /** The list scrolled under the pointer: find the item's place again. */
        const reindex = () => {
          schedule();
          const current = draft();
          if (!pointer || !current) return;
          const others = rows()
            .filter((item) => !current.keys.includes(item))
            .flatMap((item) => items.get(item) ?? []);
          const wraps = orientation() === "horizontal";
          const reversed = wraps && Boolean(others[0] && isRTL(others[0]));
          const rects = others.map((other) => other.getBoundingClientRect());
          reorder.moveTo(dropIndex(rects, pointer, wraps, reversed));
        };
        const scroller = createAutoScroll({ ignore: () => el, onScroll: reindex });
        const onMove = (event: PointerEvent) => {
          pointer = { x: event.clientX, y: event.clientY };
          if (event.type === "pointermove") scroller.update(pointer.x, pointer.y);
          schedule();
        };
        const listen = { capture: true, passive: true };
        doc.addEventListener("pointermove", onMove, listen);
        doc.addEventListener("pointerup", onMove, listen);
        doc.addEventListener("scroll", reindex, listen);
        // A new order moves the item's slot: draw it again from there.
        const unfollow = store.subscribe(schedule);
        place();

        return (land: boolean) => {
          scroller.stop();
          unfollow();
          doc.removeEventListener("pointermove", onMove, listen);
          doc.removeEventListener("pointerup", onMove, listen);
          doc.removeEventListener("scroll", reindex, listen);
          if (drawing) view?.cancelAnimationFrame(drawing);
          if (!el) return;
          // Where the item is drawn as it is let go: its landing starts there.
          place();
          const rect = el.getBoundingClientRect();
          el.style.removeProperty("--drag-follow-x");
          el.style.removeProperty("--drag-follow-y");
          if (!land) return;
          landing = { el, from: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } };
          // A drop may leave the order as it is: play once the list has re-rendered.
          if (view) frame = view.requestAnimationFrame(play);
        };
      }
      let frame = 0;

      // Whether focus is in the list. A removed item takes focus with it only
      // when it had it: focus that left for the page stays there.
      let focusWithin = false;
      const onFocusIn = () => {
        focusWithin = true;
      };
      const onFocusOut = (event: FocusEvent) => {
        const target = event.target as Node;
        // A browser may report a blur for an element removed with focus. Decide
        // once the removal is done: an element still in the page lost focus.
        queueMicrotask(() => {
          const active = doc.activeElement;
          if (target.isConnected && !(active && root.contains(active))) focusWithin = false;
        });
      };
      root.addEventListener("focusin", onFocusIn);
      root.addEventListener("focusout", onFocusOut);

      let stopDrag: ((land: boolean) => void) | undefined;
      const unsubscribe = store.subscribe(() => {
        const current = draft();
        if (current?.pointer && !stopDrag) stopDrag = follow(current.key);
        else if (!current?.pointer && stopDrag) {
          const stop = stopDrag;
          stopDrag = undefined;
          stop(true);
        }
      });

      return () => {
        observer.disconnect();
        resize?.disconnect();
        unsubscribe();
        root.removeEventListener("focusin", onFocusIn);
        root.removeEventListener("focusout", onFocusOut);
        if (frame) view?.cancelAnimationFrame(frame);
        stopDrag?.(false);
        stopDrag = undefined;
      };
    }

    return {
      roving,
      reorder,
      grid,
      /** Whether a handle part, not the item, takes the keys and the press. */
      handle,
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
      /** A press on an item or its handle: note where, for the drag it may start. */
      pointerdown(event: PointerEvent, key: string) {
        if (event.button === 0 && !draft()) press = { key, x: event.clientX, y: event.clientY };
        reorder.pointerdown(event, key);
      },
      bindRoot,
      bindItem(el: HTMLElement, key: string) {
        items.set(key, el);
        keyOf.set(el, key);
        return () => {
          if (items.get(key) === el) items.delete(key);
        };
      },
    };
  },
  slots: (slot) => ({
    root: slot<Record<never, never>, { order: string[] }>({
      attrs: (state, part) => {
        const handle = part.api.handle();
        const orientation = part.api.orientation();
        return {
          role: handle ? "grid" : "listbox",
          "aria-roledescription": handle ? undefined : part.api.roleDescription("list"),
          "aria-orientation": !handle && orientation === "horizontal" ? "horizontal" : undefined,
          "data-orientation": orientation,
          // With no row left, the grid itself takes the focus the last one had.
          tabindex: handle && part.api.reorder.order(state).length === 0 ? "-1" : undefined,
        };
      },
      state: (state, { api }) => ({ order: api.reorder.order(state) }),
      bind: (el, part) => part.api.bindRoot(el),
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
        if (part.api.handle()) return { role: "row", ...common };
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
          if (!api.handle()) api.pointerdown(event, key);
        },
      },
      bind: (el, part) => {
        const cleanups = [part.api.bindItem(el, part.key), part.api.reorder.bind(el, part)];
        if (!part.api.handle()) cleanups.push(part.api.roving.bind(el, part));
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
        tabindex: part.api.grid.tabIndex(state, part.key, "handle"),
      }),
      on: {
        keydown: (event, { el, api, key }) => {
          if (!api.reorder.keydown(event, key)) api.grid.keydown(event, el, key, "handle");
        },
        focus: (_event, { api, key }) => api.grid.enter(key, "handle"),
        pointerdown: (event, { api, key }) => api.pointerdown(event, key),
      },
      bind: (el, part) => part.api.grid.bind(el, part.key, "handle"),
    }),
    // The remove button of a row, in a list with `handle`. Its click is the
    // caller's: the list only gives it a cell of the grid and the Delete key.
    remove: slot<{ value?: string }>({
      props: { value: { kind: "string", from: "item", required: true } },
      attrs: (state, part) => ({
        type: "button",
        "aria-keyshortcuts": "Delete",
        tabindex: part.api.grid.tabIndex(state, part.key, "remove"),
      }),
      on: {
        keydown: (event, { el, api, key }) => {
          api.grid.keydown(event, el, key, "remove");
        },
        focus: (_event, { api, key }) => api.grid.enter(key, "remove"),
      },
      bind: (el, part) => part.api.grid.bind(el, part.key, "remove"),
    }),
  }),
});

export { sortableList };
