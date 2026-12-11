/**
 * SortableList, the styled component (src/components/sortable-list.tsx), over
 * the behaviour the tests in sortable-list-behavior.test.tsx already hold: its
 * Robomous API (the change reason, the announcement words, the instructions,
 * required names), its anatomy and its two shapes. Pointer drag and the look
 * are checked in the browser (#33).
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { settle } from "@ui-sdk/core/testing";
import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  SortableList,
  SortableListHandle,
  SortableListItem,
  SortableListRemove,
} from "../../src/components/sortable-list";

const STEPS: Record<string, string> = { flip: "Horizontal flip", mosaic: "Mosaic", blur: "Blur" };

function Steps({
  onValueChange,
  disabledItem,
  ...props
}: Partial<React.ComponentProps<typeof SortableList>> & { disabledItem?: string }) {
  const [order, setOrder] = React.useState(["flip", "mosaic", "blur"]);
  return (
    <SortableList
      aria-label="Augmentations"
      value={order}
      onValueChange={(next, details) => {
        onValueChange?.(next, details);
        setOrder(next);
      }}
      {...props}
    >
      {order.map((id) => (
        <SortableListItem key={id} value={id} disabled={id === disabledItem}>
          {STEPS[id]}
        </SortableListItem>
      ))}
    </SortableList>
  );
}

const press = async (keys: string) => {
  await userEvent.keyboard(keys);
  await act(() => settle());
};
const names = () => screen.getAllByRole("option").map((option) => option.textContent);
/** The polite live region: each step is read once the reader pauses. */
const announcer = () => document.querySelector('[data-ui-sdk-announcer=""]')?.textContent ?? "";

describe("SortableList", () => {
  it("is a named listbox of its items, in the order it is given, with data-slots", () => {
    render(<Steps />);
    const list = screen.getByRole("listbox", { name: "Augmentations" });
    expect(list.getAttribute("data-slot")).toBe("sortable-list");
    expect(names()).toEqual(["Horizontal flip", "Mosaic", "Blur"]);
    expect(
      screen.getAllByRole("option").every((o) => o.dataset.slot === "sortable-list-item"),
    ).toBe(true);
  });

  it("reports a keyboard move once, with the new order and the reason", async () => {
    const onValueChange = vi.fn();
    render(<Steps onValueChange={onValueChange} />);
    screen.getByRole("option", { name: "Horizontal flip" }).focus();
    await press(" {ArrowDown} ");
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(["mosaic", "flip", "blur"], { reason: "keyboard" });
    expect(names()).toEqual(["Mosaic", "Horizontal flip", "Blur"]);
    expect(document.activeElement?.textContent).toBe("Horizontal flip");
  });

  it("takes its starting order from its children when uncontrolled", async () => {
    render(
      <SortableList aria-label="Uncontrolled">
        <SortableListItem value="a">Alpha</SortableListItem>
        <SortableListItem value="b">Bravo</SortableListItem>
      </SortableList>,
    );
    expect(names()).toEqual(["Alpha", "Bravo"]);
    screen.getByRole("option", { name: "Bravo" }).focus();
    await press(" {ArrowUp} ");
    expect(names()).toEqual(["Bravo", "Alpha"]);
  });

  it("tells each item how to reorder it from the keyboard, in words the caller can replace", () => {
    const { rerender } = render(<Steps />);
    const item = screen.getByRole("option", { name: "Mosaic" });
    const describedBy = item.getAttribute("aria-describedby")!;
    expect(document.getElementById(describedBy)?.textContent).toMatch(/press Space to pick/i);
    rerender(<Steps instructions="Pulsa Espacio para mover." />);
    expect(document.getElementById(describedBy)?.textContent).toBe("Pulsa Espacio para mover.");
  });

  it("announces each step through `announce`, with itemLabel naming the item", async () => {
    const announce = vi.fn((a: { type: string; label: string; position: number; total: number }) =>
      a.type === "grab" ? `Tomado ${a.label}, ${a.position} de ${a.total}` : undefined,
    );
    render(<Steps announce={announce} itemLabel={(value) => `step ${value}`} />);
    screen.getByRole("option", { name: "Mosaic" }).focus();
    await press(" ");
    expect(announce).toHaveBeenCalledWith({
      type: "grab",
      label: "step mosaic",
      position: 2,
      total: 3,
    });
    await waitFor(() => expect(announcer()).toBe("Tomado step mosaic, 2 de 3"));
    const polite = document.querySelector('[data-ui-sdk-announcer=""]')!;
    expect(polite.getAttribute("role")).toBe("status");
    expect(polite.getAttribute("aria-live")).toBe("polite");
    expect(document.querySelector('[data-ui-sdk-announcer="assertive"]')?.textContent ?? "").toBe(
      "",
    );
  });

  it('falls back to the English sentence for a step `announce` leaves out, and says nothing for ""', async () => {
    const { unmount } = render(
      <Steps announce={(a) => (a.type === "grab" ? "Tomado" : undefined)} />,
    );
    screen.getByRole("option", { name: "Mosaic" }).focus();
    await press(" ");
    await waitFor(() => expect(announcer()).toBe("Tomado"));
    await press("{ArrowDown}");
    await waitFor(() => expect(announcer()).toMatch(/Mosaic/));
    expect(announcer()).not.toBe("Tomado");
    await press("{Escape}");
    // UI SDK writes an announcement 100ms after it clears the region, so wait
    // for the cancel sentence to land; otherwise it can arrive after `before`.
    await waitFor(() => expect(announcer()).toMatch(/back to position/));
    unmount();

    render(<Steps announce={() => ""} />);
    screen.getByRole("option", { name: "Mosaic" }).focus();
    const before = announcer();
    expect(before).not.toBe("");
    await press(" ");
    // Announcing anything clears the region at once, so an unchanged sentence
    // means nothing was announced.
    expect(announcer()).toBe(before);
  });

  it("names its role in words the caller can replace", () => {
    render(<Steps roleDescription={{ list: "lista ordenable", item: "elemento ordenable" }} />);
    expect(screen.getByRole("listbox").getAttribute("aria-roledescription")).toBe(
      "lista ordenable",
    );
    expect(
      screen.getAllByRole("option").map((o) => o.getAttribute("aria-roledescription")),
    ).toEqual(Array(3).fill("elemento ordenable"));
  });

  it("can be named by aria-labelledby", () => {
    render(
      <>
        <h2 id="steps-heading">Pipeline</h2>
        <SortableList aria-labelledby="steps-heading">
          <SortableListItem value="a">Alpha</SortableListItem>
        </SortableList>
      </>,
    );
    expect(screen.getByRole("listbox", { name: "Pipeline" })).toBeTruthy();
  });

  it("follows a value the caller changes", () => {
    const { rerender } = render(
      <SortableList aria-label="Controlled" value={["a", "b"]}>
        <SortableListItem value="a">Alpha</SortableListItem>
        <SortableListItem value="b">Bravo</SortableListItem>
      </SortableList>,
    );
    expect(names()).toEqual(["Alpha", "Bravo"]);
    rerender(
      <SortableList aria-label="Controlled" value={["b", "a"]}>
        <SortableListItem value="a">Alpha</SortableListItem>
        <SortableListItem value="b">Bravo</SortableListItem>
      </SortableList>,
    );
    expect(names()).toEqual(["Bravo", "Alpha"]);
  });

  it("keeps up with items added and removed, and renders items an order leaves out", async () => {
    const onValueChange = vi.fn();
    function Growing({ ids }: { ids: string[] }) {
      return (
        <SortableList aria-label="Growing" onValueChange={onValueChange}>
          {ids.map((id) => (
            <SortableListItem key={id} value={id}>
              {id.toUpperCase()}
            </SortableListItem>
          ))}
        </SortableList>
      );
    }
    const { rerender } = render(<Growing ids={["a", "b", "c"]} />);
    screen.getByRole("option", { name: "C" }).focus();
    await press(" {ArrowUp} ");
    expect(names()).toEqual(["A", "C", "B"]);

    rerender(<Growing ids={["a", "b", "c", "d"]} />);
    expect(names()).toEqual(["A", "C", "B", "D"]);

    rerender(<Growing ids={["a", "b", "d"]} />);
    expect(names()).toEqual(["A", "B", "D"]);
    // No phantom key: one step down moves past exactly one item.
    screen.getByRole("option", { name: "A" }).focus();
    await press(" {ArrowDown} ");
    expect(onValueChange).toHaveBeenLastCalledWith(["b", "a", "d"], { reason: "keyboard" });

    render(
      <SortableList aria-label="Partial" value={["y", "ghost"]}>
        <SortableListItem value="x">X</SortableListItem>
        <SortableListItem value="y">Y</SortableListItem>
      </SortableList>,
    );
    const partial = screen.getByRole("listbox", { name: "Partial" });
    expect([...partial.querySelectorAll("[role=option]")].map((o) => o.textContent)).toEqual([
      "Y",
      "X",
    ]);
  });

  it("takes items from inside a Fragment", () => {
    render(
      <SortableList aria-label="Fragment">
        <>
          <SortableListItem value="a">Alpha</SortableListItem>
          <SortableListItem value="b">Bravo</SortableListItem>
        </>
      </SortableList>,
    );
    expect(names()).toEqual(["Alpha", "Bravo"]);
  });

  it("reports a pointer drop as a drag", async () => {
    const onValueChange = vi.fn();
    // jsdom lays nothing out: each item is 40px tall, stacked in DOM order.
    const rect = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockImplementation(function (this: HTMLElement) {
        const index = this.parentElement ? [...this.parentElement.children].indexOf(this) : 0;
        return DOMRect.fromRect({ x: 0, y: index * 40, width: 200, height: 40 });
      });
    render(<Steps onValueChange={onValueChange} />);
    const flip = screen.getByRole("option", { name: "Horizontal flip" });
    const pointer = { pointerId: 1, pointerType: "mouse", button: 0, buttons: 1, isPrimary: true };
    fireEvent.pointerDown(flip, { ...pointer, clientX: 10, clientY: 20 });
    fireEvent.pointerMove(document, { ...pointer, clientX: 10, clientY: 200 });
    fireEvent.pointerUp(document, { ...pointer, buttons: 0, clientX: 10, clientY: 200 });
    await act(() => settle());
    rect.mockRestore();
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(["mosaic", "blur", "flip"], { reason: "drag" });
  });

  it("with disabled, keeps every item in place", async () => {
    const onValueChange = vi.fn();
    render(<Steps disabled onValueChange={onValueChange} />);
    expect(screen.getByRole("listbox").getAttribute("aria-disabled")).toBe("true");
    expect(
      screen.getAllByRole("option").every((o) => o.getAttribute("aria-disabled") === "true"),
    ).toBe(true);
    screen.getByRole("option", { name: "Mosaic" }).focus();
    await press(" {ArrowDown} ");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("keeps a disabled item in place and marks it", async () => {
    const onValueChange = vi.fn();
    render(<Steps disabledItem="mosaic" onValueChange={onValueChange} />);
    const mosaic = screen.getByRole("option", { name: "Mosaic" });
    expect(mosaic.getAttribute("aria-disabled")).toBe("true");
    expect(mosaic.hasAttribute("data-disabled")).toBe(true);
    mosaic.focus();
    await press(" ");
    expect(mosaic.getAttribute("aria-selected")).toBe("false");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("with handle, is a grid of rows whose named handles move their items", async () => {
    const onValueChange = vi.fn();
    function WithHandles() {
      const [order, setOrder] = React.useState(["flip", "mosaic"]);
      return (
        <SortableList
          aria-label="Augmentations"
          handle
          value={order}
          onValueChange={(next, details) => {
            onValueChange(next, details);
            setOrder(next);
          }}
        >
          {order.map((id) => (
            <SortableListItem key={id} value={id}>
              <SortableListHandle aria-label={`Reorder ${STEPS[id]}`} />
              {STEPS[id]}
            </SortableListItem>
          ))}
        </SortableList>
      );
    }
    render(<WithHandles />);
    const grid = screen.getByRole("grid", { name: "Augmentations" });
    expect(screen.queryByRole("option")).toBeNull();
    const rows = screen.getAllByRole("row");
    expect(rows.map((row) => row.dataset.slot)).toEqual(Array(2).fill("sortable-list-item"));
    // Every child of a row is a cell: the grip's, and one for the text.
    for (const row of rows) {
      expect([...row.children].map((cell) => cell.getAttribute("role"))).toEqual([
        "gridcell",
        "gridcell",
      ]);
    }
    expect(grid.contains(screen.getByRole("gridcell", { name: "Mosaic" }))).toBe(true);
    const grip = screen.getByRole("button", { name: "Reorder Horizontal flip" });
    expect(grip.dataset.slot).toBe("sortable-list-handle");
    expect(grip.getAttribute("type")).toBe("button");
    expect(document.getElementById(grip.getAttribute("aria-describedby")!)).not.toBeNull();
    grip.focus();
    await press(" {ArrowDown} ");
    expect(onValueChange).toHaveBeenCalledWith(["mosaic", "flip"], { reason: "keyboard" });
    expect(document.activeElement).toBe(grip);
  });

  describe("with handle and a remove button", () => {
    const INITIAL = ["flip", "mosaic", "blur"];

    function Removable({ onValueChange }: { onValueChange?: (value: string[]) => void }) {
      const [order, setOrder] = React.useState(INITIAL);
      return (
        <>
          <button type="button">Before</button>
          <SortableList
            aria-label="Augmentations"
            handle
            value={order}
            onValueChange={(next) => {
              onValueChange?.(next);
              setOrder(next);
            }}
          >
            {order.map((id) => (
              <SortableListItem key={id} value={id}>
                <SortableListHandle aria-label={`Reorder ${STEPS[id]}`} />
                {STEPS[id]}
                <SortableListRemove
                  aria-label={`Remove ${STEPS[id]}`}
                  onClick={() => setOrder((current) => current.filter((key) => key !== id))}
                />
              </SortableListItem>
            ))}
          </SortableList>
          <button type="button">After</button>
        </>
      );
    }

    const button = (name: string) => screen.getByRole("button", { name });
    const rowNames = () =>
      screen
        .getAllByRole("row")
        .map((row) => row.querySelector("[data-slot=sortable-list-item-content]")?.textContent);

    it("is a row of three cells, its remove button a named button with the Delete shortcut", () => {
      render(<Removable />);
      const row = screen.getAllByRole("row")[0]!;
      expect([...row.children].map((cell) => cell.getAttribute("role"))).toEqual([
        "gridcell",
        "gridcell",
        "gridcell",
      ]);
      const remove = button("Remove Horizontal flip");
      expect(remove.dataset.slot).toBe("sortable-list-remove");
      expect(remove.getAttribute("type")).toBe("button");
      expect(remove.getAttribute("aria-keyshortcuts")).toBe("Delete");
    });

    it("is one tab stop, and the arrows, Home and End move between its cells", async () => {
      render(<Removable />);
      button("Before").focus();
      await userEvent.tab();
      expect(document.activeElement).toBe(button("Reorder Horizontal flip"));
      await userEvent.tab();
      expect(document.activeElement).toBe(button("After"));
      await userEvent.tab({ shift: true });
      expect(document.activeElement).toBe(button("Reorder Horizontal flip"));

      await press("{ArrowDown}");
      expect(document.activeElement).toBe(button("Reorder Mosaic"));
      await press("{ArrowRight}");
      expect(document.activeElement).toBe(button("Remove Mosaic"));
      await press("{ArrowDown}");
      expect(document.activeElement).toBe(button("Remove Blur"));
      await press("{ArrowDown}");
      expect(document.activeElement).toBe(button("Remove Blur"));
      await press("{ArrowLeft}");
      expect(document.activeElement).toBe(button("Reorder Blur"));
      await press("{End}");
      expect(document.activeElement).toBe(button("Remove Blur"));
      await press("{Home}");
      expect(document.activeElement).toBe(button("Reorder Blur"));
      await press("{Control>}{Home}{/Control}");
      expect(document.activeElement).toBe(button("Reorder Horizontal flip"));
      await press("{Control>}{End}{/Control}");
      expect(document.activeElement).toBe(button("Remove Blur"));

      // The cell focused last keeps the tab stop.
      expect(
        screen.getAllByRole("button").filter((el) => el.getAttribute("tabindex") !== "-1"),
      ).toEqual([button("Before"), button("Remove Blur"), button("After")]);
    });

    it("moves a row from its grip without touching the remove buttons", async () => {
      const onValueChange = vi.fn();
      render(<Removable onValueChange={onValueChange} />);
      button("Reorder Horizontal flip").focus();
      await press(" {ArrowDown}{ArrowDown} ");
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenCalledWith(["mosaic", "blur", "flip"]);
      expect(rowNames()).toEqual(["Mosaic", "Blur", "Horizontal flip"]);
      expect(document.activeElement).toBe(button("Reorder Horizontal flip"));
    });

    it("removes a row from its button, and focus goes to the same cell of the row in its place", async () => {
      render(<Removable />);
      await userEvent.click(button("Remove Mosaic"));
      await act(() => settle());
      expect(rowNames()).toEqual(["Horizontal flip", "Blur"]);
      await waitFor(() => expect(document.activeElement).toBe(button("Remove Blur")));
    });

    it("removes a row with Delete from any of its cells; the last row hands focus to the grid", async () => {
      render(<Removable />);
      button("Reorder Blur").focus();
      await press("{Delete}");
      expect(rowNames()).toEqual(["Horizontal flip", "Mosaic"]);
      // Nothing after it: focus goes to the row before, in the same column.
      await waitFor(() => expect(document.activeElement).toBe(button("Reorder Mosaic")));

      await press("{Backspace}");
      await waitFor(() => expect(document.activeElement).toBe(button("Reorder Horizontal flip")));
      await press("{Delete}");
      expect(screen.queryAllByRole("row")).toHaveLength(0);
      const grid = screen.getByRole("grid", { name: "Augmentations" });
      await waitFor(() => expect(document.activeElement).toBe(grid));
    });

    it("takes no Delete while a row is picked up", async () => {
      render(<Removable />);
      button("Reorder Mosaic").focus();
      await press(" {Delete}");
      expect(screen.getAllByRole("row")).toHaveLength(3);
      await press("{Escape}");
      expect(rowNames()).toEqual(["Horizontal flip", "Mosaic", "Blur"]);
    });

    it("leaves focus on the page when a row goes after focus left the list", async () => {
      render(<Removable />);
      const remove = button("Remove Mosaic");
      remove.focus();
      remove.blur();
      await act(() => settle());
      expect(document.activeElement).toBe(document.body);
      fireEvent.click(remove);
      await act(() => settle());
      expect(rowNames()).toEqual(["Horizontal flip", "Blur"]);
      expect(document.activeElement).toBe(document.body);
    });

    it("hands the tab stop back to the handle when a row's remove button goes away", async () => {
      function Toggling({ removable }: { removable: boolean }) {
        return (
          <SortableList aria-label="Augmentations" handle>
            <SortableListItem value="flip">
              <SortableListHandle aria-label="Reorder Horizontal flip" />
              Horizontal flip
              {removable ? <SortableListRemove aria-label="Remove Horizontal flip" /> : null}
            </SortableListItem>
          </SortableList>
        );
      }
      const { rerender } = render(<Toggling removable />);
      button("Remove Horizontal flip").focus();
      await act(() => settle());
      expect(button("Reorder Horizontal flip").getAttribute("tabindex")).toBe("-1");
      rerender(<Toggling removable={false} />);
      await act(() => settle());
      await waitFor(() =>
        expect(button("Reorder Horizontal flip").getAttribute("tabindex")).toBe("0"),
      );
    });

    it("refuses to render without handle", () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      expect(() =>
        render(
          <SortableList aria-label="No handle">
            <SortableListItem value="a">
              A <SortableListRemove aria-label="Remove A" />
            </SortableListItem>
          </SortableList>,
        ),
      ).toThrow(/needs `handle`/);
      vi.mocked(console.error).mockRestore();
    });
  });

  it("refuses to render a part outside a SortableList", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<SortableListItem value="x">X</SortableListItem>)).toThrow(
      /must be inside a SortableList/,
    );
    vi.mocked(console.error).mockRestore();
  });

  it("requires names at the type level", () => {
    // These lines must keep failing to typecheck: a list and a handle need a name.
    // @ts-expect-error a SortableList needs aria-label or aria-labelledby
    const unnamedList = <SortableList>{null}</SortableList>;
    // @ts-expect-error a handle needs aria-label
    const unnamedHandle = <SortableListHandle />;
    // @ts-expect-error a handle is disabled with its item, not on its own
    const disabledHandle = <SortableListHandle aria-label="Reorder" disabled />;
    // @ts-expect-error a remove button needs aria-label
    const unnamedRemove = <SortableListRemove />;
    expect(unnamedList && unnamedHandle && disabledHandle && unnamedRemove).toBeTruthy();
  });
});

/**
 * The motion, in jsdom: it lays nothing out and has no Web Animations API, so
 * each item is given a place (40px a row, in DOM order) and `animate` records
 * what would play. Whether it looks right is the browser suite's to say.
 */
describe("SortableList motion", () => {
  interface Played {
    el: HTMLElement;
    keyframes: Keyframe[];
    options: KeyframeAnimationOptions;
  }
  let played: Played[] = [];
  let reduce = false;
  const offsetTop = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetTop")!;
  const matchMedia = window.matchMedia;

  beforeEach(() => {
    played = [];
    reduce = false;
    Object.defineProperty(HTMLElement.prototype, "offsetTop", {
      configurable: true,
      get(this: HTMLElement) {
        const siblings = this.parentElement ? [...this.parentElement.children] : [];
        return siblings.indexOf(this) * 40;
      },
    });
    HTMLElement.prototype.animate = function (keyframes, options) {
      played.push({
        el: this,
        keyframes: keyframes as Keyframe[],
        options: options as KeyframeAnimationOptions,
      });
      return { id: "", cancel() {}, finished: Promise.resolve() } as unknown as Animation;
    };
    HTMLElement.prototype.getAnimations = () => [];
    window.matchMedia = ((query: string) => ({
      matches: reduce && query.includes("reduce"),
    })) as unknown as typeof window.matchMedia;
  });

  afterEach(() => {
    Object.defineProperty(HTMLElement.prototype, "offsetTop", offsetTop);
    window.matchMedia = matchMedia;
    const prototype = HTMLElement.prototype as unknown as Record<string, unknown>;
    delete prototype.animate;
    delete prototype.getAnimations;
  });

  function Removable() {
    const [order, setOrder] = React.useState(["flip", "mosaic", "blur"]);
    return (
      <SortableList aria-label="Augmentations" handle value={order} onValueChange={setOrder}>
        {order.map((id) => (
          <SortableListItem key={id} value={id}>
            <SortableListHandle aria-label={`Reorder ${STEPS[id]}`} />
            {STEPS[id]}
            <SortableListRemove
              aria-label={`Remove ${STEPS[id]}`}
              onClick={() => setOrder((current) => current.filter((key) => key !== id))}
            />
          </SortableListItem>
        ))}
      </SortableList>
    );
  }

  const row = (name: string) =>
    screen.getByRole("button", { name: `Reorder ${name}` }).closest("li")!;

  it("springs each item from where it was drawn to its new place, on a keyboard move", async () => {
    render(<Removable />);
    screen.getByRole("button", { name: "Reorder Horizontal flip" }).focus();
    await press(" {ArrowDown}");
    const moved = played.filter((p) => p.options.easing?.startsWith("linear("));
    expect(moved).toHaveLength(2);
    const from = (el: HTMLElement) => moved.find((p) => p.el === el)?.keyframes;
    // Mosaic moved up a row, so it starts a row lower; the carried item, the other way.
    expect(from(row("Mosaic"))).toEqual([
      { transform: "translate(0px, 40px)" },
      { transform: "none" },
    ]);
    expect(from(row("Horizontal flip"))).toEqual([
      { transform: "translate(0px, -40px)" },
      { transform: "none" },
    ]);
    await press(" ");
  });

  it("draws a removed item's exit as an inert copy, out of the accessibility tree, then drops it", async () => {
    render(<Removable />);
    const list = screen.getByRole("grid", { name: "Augmentations" });
    await userEvent.click(screen.getByRole("button", { name: "Remove Mosaic" }));
    const exit = played.find((p) => p.el.dataset.exiting !== undefined);
    expect(exit).toBeDefined();
    const copy = exit!.el;
    expect(copy.getAttribute("aria-hidden")).toBe("true");
    expect(copy.inert).toBe(true);
    expect(copy.textContent).toContain("Mosaic");
    expect(copy.style.position).toBe("absolute");
    expect(copy.style.top).toBe("40px");
    for (const el of [copy, ...copy.querySelectorAll("*")]) {
      expect(el.hasAttribute("id")).toBe(false);
      expect(el.hasAttribute("role")).toBe(false);
      expect(el.hasAttribute("data-slot")).toBe(false);
    }
    // The rows below close the gap with a spring.
    expect(played.some((p) => p.el === row("Blur"))).toBe(true);
    expect(screen.getAllByRole("row")).toHaveLength(2);
    // Once its animation finishes, the copy is gone.
    await waitFor(() => expect(list.contains(copy)).toBe(false));
  });

  it("plays nothing under reduced motion: no spring, no exit", async () => {
    reduce = true;
    render(<Removable />);
    screen.getByRole("button", { name: "Reorder Horizontal flip" }).focus();
    await press(" {ArrowDown} ");
    await userEvent.click(screen.getByRole("button", { name: "Remove Mosaic" }));
    expect(screen.getAllByRole("row")).toHaveLength(2);
    expect(played).toEqual([]);
  });
});
