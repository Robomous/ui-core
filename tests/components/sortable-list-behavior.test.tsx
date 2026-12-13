/**
 * The SortableList behaviour (`src/behaviors/sortable-list.ts`) through a bare,
 * unstyled harness: what the keyboard does, what a screen reader hears, what
 * happens to focus, disabled items and a controlled order. The styled component
 * and the pointer drag are tested with it in the browser (#32, #33).
 */
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { checkPattern, settle } from "@ui-sdk/core/testing";
import { createParts } from "@ui-sdk/react/primitive";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import {
  moveItem,
  sortableList,
  type SortableListOptions,
} from "../../src/behaviors/sortable-list";
import { REFLOW, SETTLE, spring } from "../../src/behaviors/reorder-motion";

const { Root, Item, Handle } = createParts(sortableList, {
  root: "ul",
  item: "li",
  handle: "button",
});

const NAMES: Record<string, string> = { a: "Alpha", b: "Bravo", c: "Charlie", d: "Delta" };

function List({
  disabled = [],
  ...options
}: SortableListOptions & { disabled?: string[]; "aria-label"?: string }) {
  return (
    <Root aria-label="Steps" {...options}>
      {({ order }: { order: string[] }) =>
        order.map((key) => (
          <Item key={key} value={key} disabled={disabled.includes(key)}>
            {options.handle ? (
              <>
                {NAMES[key]}
                <Handle aria-label={`Reorder ${NAMES[key]}`}>⠿</Handle>
              </>
            ) : (
              NAMES[key]
            )}
          </Item>
        ))
      }
    </Root>
  );
}

/** A parent that owns the order, and can refuse a change. */
function Controlled({
  accept = true,
  onChange,
}: {
  accept?: boolean;
  onChange: (value: string[]) => void;
}) {
  const [value, setValue] = React.useState(["a", "b", "c"]);
  return (
    <List
      value={value}
      onValueChange={(next) => {
        onChange(next);
        if (accept) setValue(next);
      }}
    />
  );
}

const order = () => screen.getAllByRole("option").map((option) => option.textContent);
const press = async (keys: string) => {
  await userEvent.keyboard(keys);
  await act(() => settle());
};

describe("spring", () => {
  const stops = (easing: string) => easing.slice("linear(".length, -1).split(", ").map(Number);

  it("bakes a spring into a `linear()` easing from 0 to 1, and says how long it takes", () => {
    for (const { easing, duration } of [REFLOW, SETTLE, spring(300, 20)]) {
      const points = stops(easing);
      expect(easing).toMatch(/^linear\(0, .*, 1\)$/);
      expect(points.length).toBeLessThanOrEqual(50);
      expect(duration).toBeGreaterThan(100);
      expect(duration).toBeLessThanOrEqual(2000);
    }
  });

  it("overshoots on landing, a little more than the items making room do", () => {
    const peak = (easing: string) => Math.max(...stops(easing));
    expect(peak(SETTLE.easing)).toBeGreaterThan(1.02);
    expect(peak(SETTLE.easing)).toBeLessThan(1.1);
    expect(peak(REFLOW.easing)).toBeLessThan(peak(SETTLE.easing));
    // Critically damped, a spring never passes its target.
    expect(peak(spring(400, 40).easing)).toBeLessThanOrEqual(1);
  });
});

describe("moveItem", () => {
  it("moves one key and keeps the others in order", () => {
    expect(moveItem(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveItem(["a", "b", "c", "d"], 3, 0)).toEqual(["d", "a", "b", "c"]);
  });

  it("returns the same order for a move to the same place or of nothing", () => {
    expect(moveItem(["a", "b"], 1, 1)).toEqual(["a", "b"]);
    expect(moveItem(["a", "b"], 5, 0)).toEqual(["a", "b"]);
  });

  it("clamps a target past either end", () => {
    expect(moveItem(["a", "b", "c"], 0, 99)).toEqual(["b", "c", "a"]);
    expect(moveItem(["a", "b", "c"], 2, -4)).toEqual(["c", "a", "b"]);
  });
});

describe("SortableList behaviour", () => {
  it("is a named listbox of sortable options with one tab stop", () => {
    render(<List defaultValue={["a", "b", "c"]} />);
    const list = screen.getByRole("listbox", { name: "Steps" });
    expect(list.getAttribute("aria-roledescription")).toBe("sortable list");
    const options = screen.getAllByRole("option");
    expect(options.map((o) => o.getAttribute("aria-roledescription"))).toEqual(
      Array(3).fill("sortable item"),
    );
    expect(options.map((o) => o.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
  });

  it("picks up, moves and drops with the keyboard: one change, focus kept on the item", async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    screen.getByRole("option", { name: "Alpha" }).focus();
    await press(" ");
    expect(screen.getByRole("option", { name: "Alpha" }).getAttribute("aria-selected")).toBe(
      "true",
    );
    await press("{ArrowDown}{ArrowDown}");
    expect(onChange).not.toHaveBeenCalled();
    await press(" ");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(["b", "c", "a"]);
    expect(order()).toEqual(["Bravo", "Charlie", "Alpha"]);
    expect(document.activeElement?.textContent).toBe("Alpha");
  });

  it("puts the item back on Escape, with no change", async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    screen.getByRole("option", { name: "Alpha" }).focus();
    await press(" {ArrowDown}{Escape}");
    expect(onChange).not.toHaveBeenCalled();
    expect(order()).toEqual(["Alpha", "Bravo", "Charlie"]);
    expect(document.activeElement?.textContent).toBe("Alpha");
  });

  it("moves to either end with Home and End", async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    screen.getByRole("option", { name: "Alpha" }).focus();
    await press(" {End} ");
    expect(onChange).toHaveBeenLastCalledWith(["b", "c", "a"]);
    await press(" {Home} ");
    expect(onChange).toHaveBeenLastCalledWith(["a", "b", "c"]);
  });

  it("keeps the caller's order when it refuses the change", async () => {
    const onChange = vi.fn();
    render(<Controlled accept={false} onChange={onChange} />);
    screen.getByRole("option", { name: "Alpha" }).focus();
    await press(" {ArrowDown} ");
    expect(onChange).toHaveBeenCalledWith(["b", "a", "c"]);
    expect(order()).toEqual(["Alpha", "Bravo", "Charlie"]);
  });

  it("works uncontrolled from defaultValue", async () => {
    const onValueChange = vi.fn();
    render(<List defaultValue={["a", "b", "c"]} onValueChange={onValueChange} />);
    screen.getByRole("option", { name: "Charlie" }).focus();
    await press(" {ArrowUp} ");
    expect(order()).toEqual(["Alpha", "Charlie", "Bravo"]);
    expect(onValueChange.mock.calls[0]?.[0]).toEqual(["a", "c", "b"]);
  });

  it("does not pick up a disabled item, and moves others past it", async () => {
    const onValueChange = vi.fn();
    render(<List defaultValue={["a", "b", "c"]} disabled={["b"]} onValueChange={onValueChange} />);
    const bravo = screen.getByRole("option", { name: "Bravo" });
    expect(bravo.getAttribute("aria-disabled")).toBe("true");
    bravo.focus();
    await press(" ");
    expect(bravo.getAttribute("aria-selected")).toBe("false");
    await press("{ArrowDown}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(order()).toEqual(["Alpha", "Bravo", "Charlie"]);

    screen.getByRole("option", { name: "Alpha" }).focus();
    await press(" {ArrowDown}{ArrowDown} ");
    expect(order()).toEqual(["Bravo", "Charlie", "Alpha"]);
  });

  it("jumps to an item by typing the start of its name", async () => {
    render(<List defaultValue={["a", "b", "c", "d"]} />);
    screen.getByRole("option", { name: "Alpha" }).focus();
    await press("c");
    expect(document.activeElement?.textContent).toBe("Charlie");
  });

  it("announces each step, in words the caller can change", async () => {
    render(
      <List
        defaultValue={["a", "b", "c"]}
        message={(m) => (m.type === "grab" ? `Holding ${m.label}, ${m.position}/${m.total}` : "")}
      />,
    );
    screen.getByRole("option", { name: "Alpha" }).focus();
    await press(" ");
    await waitFor(() =>
      expect(document.querySelector('[data-ui-sdk-announcer=""]')?.textContent).toBe(
        "Holding Alpha, 1/3",
      ),
    );
  });

  it("passes the WAI-ARIA listbox pattern check, except where sorting must differ", async () => {
    render(<List defaultValue={["a", "b", "c", "d"]} />);
    let report = "";
    await act(async () => {
      try {
        await checkPattern(screen.getByRole("listbox"), "listbox");
      } catch (error) {
        report = String(error instanceof Error ? error.message : error);
      }
    });
    // checkPattern presses Space to select an option; in a sortable list Space
    // picks the item up, and while an item is moving every key belongs to the
    // move, so the letter it types next is (rightly) not a jump. Typeahead
    // outside a move is tested above. Anything else it reports fails here.
    const problems = report.split("\n").filter((line) => line.startsWith("- "));
    expect(
      problems.filter((line) => !/type-ahead/.test(line)),
      report,
    ).toEqual([]);
    expect(problems.length, "if type-ahead now passes, drop this exception").toBe(1);
  });

  it("with handle, is a grid of rows whose handles take the keys, one tab stop between them", async () => {
    const onValueChange = vi.fn();
    render(<List handle defaultValue={["a", "b", "c"]} onValueChange={onValueChange} />);
    expect(screen.getByRole("grid", { name: "Steps" })).toBeTruthy();
    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.queryByRole("option")).toBeNull();
    const grips = () => screen.getAllByRole("button", { name: /^Reorder / });
    expect(grips().map((grip) => grip.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);

    screen.getByRole("button", { name: "Reorder Alpha" }).focus();
    await press(" {ArrowDown} ");
    expect(onValueChange.mock.calls[0]?.[0]).toEqual(["b", "a", "c"]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Reorder Alpha" }));

    // Not picked up, Up and Down move focus between the rows, and the tab stop with it.
    await press("{ArrowUp}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Reorder Bravo" }));
    expect(grips().map((grip) => grip.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
    await press("{ArrowDown}{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Reorder Charlie" }));
    expect(grips().map((grip) => grip.getAttribute("tabindex"))).toEqual(["-1", "-1", "0"]);
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("runs horizontally with Left and Right", async () => {
    const onValueChange = vi.fn();
    render(
      <List
        orientation="horizontal"
        defaultValue={["a", "b", "c"]}
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole("listbox").getAttribute("aria-orientation")).toBe("horizontal");
    screen.getByRole("option", { name: "Alpha" }).focus();
    await press(" {ArrowRight} ");
    expect(onValueChange.mock.calls[0]?.[0]).toEqual(["b", "a", "c"]);
  });
});
