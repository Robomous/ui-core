/**
 * Structure that assistive technology reads: a toggle group's arrow keys follow
 * its axis, a progress bar fills by its share of `max`, an item inside a group
 * is a list item, and a table too wide for its frame can be reached and
 * scrolled from the keyboard.
 */

import type * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Item, ItemGroup } from "../../src/components/item";
import { Progress } from "../../src/components/progress";
import {
  DataTable,
  DataTableContent,
  createDataTableColumnHelper,
} from "../../src/components/data-table";
import { ToggleGroup, ToggleGroupItem } from "../../src/components/toggle-group";

describe("ToggleGroup", () => {
  it("hands its orientation to the roving focus, so a vertical group moves on the up and down arrows", async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup type="single" orientation="vertical" aria-label="Tool">
        <ToggleGroupItem value="box">Box</ToggleGroupItem>
        <ToggleGroupItem value="polygon">Polygon</ToggleGroupItem>
      </ToggleGroup>,
    );
    const box = screen.getByRole("radio", { name: "Box" });
    const polygon = screen.getByRole("radio", { name: "Polygon" });
    box.focus();
    // The cross axis does nothing: without the orientation every arrow would move.
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(box);
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(polygon);
  });

  // A caller's `style` merges with the spacing the group sets for itself (#103).
  it("keeps its spacing when the caller passes a style", () => {
    render(
      <ToggleGroup type="single" spacing={2} style={{ width: 200 }} aria-label="Tool">
        <ToggleGroupItem value="box">Box</ToggleGroupItem>
      </ToggleGroup>,
    );
    const group = screen.getByRole("radiogroup", { name: "Tool" });
    expect(group.style.width).toBe("200px");
    expect(group.style.getPropertyValue("--gap")).toBe("2");
  });

  it("lets a caller's own --gap win the key it names", () => {
    render(
      <ToggleGroup
        type="single"
        spacing={2}
        style={{ "--gap": 4 } as React.CSSProperties}
        aria-label="Tool"
      >
        <ToggleGroupItem value="box">Box</ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(screen.getByRole("radiogroup", { name: "Tool" }).style.getPropertyValue("--gap")).toBe(
      "4",
    );
  });
});

describe("Progress", () => {
  const indicator = () =>
    document.querySelector<HTMLElement>('[data-slot="progress-indicator"]')!.style.transform;

  it("fills by the share of max", () => {
    render(<Progress value={3} max={12} aria-label="Batches" />);
    expect(indicator()).toBe("translateX(-75%)");
    expect(screen.getByRole("progressbar").getAttribute("aria-valuemax")).toBe("12");
  });

  it("reads value as a percentage when max is left alone", () => {
    render(<Progress value={40} aria-label="Upload" />);
    expect(indicator()).toBe("translateX(-60%)");
  });

  // The bar and the ARIA state must agree for every input (#105). `now` is what a screen
  // reader announces (null: no `aria-valuenow`, so indeterminate); `fill` is how much is drawn.
  const cases: Array<{
    name: string;
    props: { value?: number | null; max?: number };
    now: string | null;
    max: string;
    fill: number;
  }> = [
    {
      name: "a value above max is held at max",
      props: { value: 150, max: 100 },
      now: "100",
      max: "100",
      fill: 100,
    },
    {
      name: "an infinite value is held at max",
      props: { value: Infinity },
      now: "100",
      max: "100",
      fill: 100,
    },
    { name: "a negative value is held at 0", props: { value: -10 }, now: "0", max: "100", fill: 0 },
    {
      name: "NaN is indeterminate and draws an empty bar",
      props: { value: NaN },
      now: null,
      max: "100",
      fill: 0,
    },
    {
      name: "a missing value is indeterminate and draws an empty bar",
      props: {},
      now: null,
      max: "100",
      fill: 0,
    },
    {
      name: "a null value is indeterminate and draws an empty bar",
      props: { value: null },
      now: null,
      max: "100",
      fill: 0,
    },
    {
      name: "a zero max falls back to 100 in both",
      props: { value: 5, max: 0 },
      now: "5",
      max: "100",
      fill: 5,
    },
    {
      name: "a negative max falls back to 100 in both",
      props: { value: 50, max: -4 },
      now: "50",
      max: "100",
      fill: 50,
    },
    {
      name: "a NaN max falls back to 100 in both",
      props: { value: 25, max: NaN },
      now: "25",
      max: "100",
      fill: 25,
    },
    {
      name: "a value is held to a custom max",
      props: { value: 20, max: 12 },
      now: "12",
      max: "12",
      fill: 100,
    },
  ];

  it.each(cases)("$name", ({ props, now, max, fill }) => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Progress aria-label="Work" {...props} />);
    const bar = screen.getByRole("progressbar", { name: "Work" });
    expect(bar.getAttribute("aria-valuenow")).toBe(now);
    expect(bar.getAttribute("aria-valuemax")).toBe(max);
    expect(indicator()).toBe(`translateX(-${100 - fill}%)`);
    // Normalised before Radix sees it, so it has nothing to complain about.
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("reports a full bar as complete and a partial one as loading", () => {
    const { rerender } = render(<Progress value={150} aria-label="Work" />);
    expect(screen.getByRole("progressbar").getAttribute("data-state")).toBe("complete");
    rerender(<Progress value={50} aria-label="Work" />);
    expect(screen.getByRole("progressbar").getAttribute("data-state")).toBe("loading");
    rerender(<Progress value={NaN} aria-label="Work" />);
    expect(screen.getByRole("progressbar").getAttribute("data-state")).toBe("indeterminate");
  });
});

describe("Item", () => {
  it("is a list item inside a group and a plain row outside one", () => {
    render(
      <>
        <ItemGroup>
          <Item>Inside</Item>
        </ItemGroup>
        <Item>Outside</Item>
      </>,
    );
    expect(screen.getByRole("list").children).toHaveLength(1);
    expect(screen.getByRole("listitem").textContent).toBe("Inside");
    expect(screen.getByText("Outside").getAttribute("role")).toBeNull();
  });

  it("steps its padding down with size, so sm is tighter than default and xs tighter still", () => {
    render(
      <>
        <Item>Default</Item>
        <Item size="sm">Small</Item>
        <Item size="xs">Extra small</Item>
      </>,
    );
    const padding = (name: string) => screen.getByText(name).className.match(/\bpy-[\d.]+\b/)?.[0];
    expect([padding("Default"), padding("Small"), padding("Extra small")]).toEqual([
      "py-2.5",
      "py-2",
      "py-1.5",
    ]);
  });

  it("keeps a link a link when it renders through asChild", () => {
    render(
      <ItemGroup>
        <Item asChild>
          <a href="/runs/418">Run 418</a>
        </Item>
      </ItemGroup>,
    );
    expect(screen.getByRole("link", { name: "Run 418" })).toBeTruthy();
  });

  it("gives an asChild row its own list item inside a group, so the list owns only list items", () => {
    render(
      <ItemGroup>
        <Item>Plain</Item>
        <Item asChild>
          <a href="/runs/418">Run 418</a>
        </Item>
      </ItemGroup>,
    );
    const list = screen.getByRole("list");
    expect(Array.from(list.children).map((child) => child.getAttribute("role"))).toEqual([
      "listitem",
      "listitem",
    ]);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    const link = screen.getByRole("link", { name: "Run 418" });
    expect(link.parentElement?.getAttribute("role")).toBe("listitem");
  });

  it("adds no wrapper to an asChild row outside a group", () => {
    const { container } = render(
      <Item asChild>
        <a href="/runs/418">Run 418</a>
      </Item>,
    );
    expect(screen.queryByRole("listitem")).toBeNull();
    expect(container.firstElementChild).toBe(screen.getByRole("link", { name: "Run 418" }));
  });
});

describe("DataTable's card", () => {
  const widths = Object.getOwnPropertyDescriptors(Element.prototype);
  afterEach(() => {
    Object.defineProperty(Element.prototype, "scrollWidth", widths.scrollWidth!);
    Object.defineProperty(Element.prototype, "clientWidth", widths.clientWidth!);
  });

  function setWidths(scroll: number, client: number) {
    Object.defineProperty(Element.prototype, "scrollWidth", {
      configurable: true,
      get: () => scroll,
    });
    Object.defineProperty(Element.prototype, "clientWidth", {
      configurable: true,
      get: () => client,
    });
  }

  const column = createDataTableColumnHelper<{ id: string }>();
  const columns = column.columns([column.accessor("id", { header: "Run" })]);
  const table = (
    <DataTable columns={columns} data={[{ id: "dep-2291" }]} sortable={false} paginated={false}>
      <DataTableContent />
    </DataTable>
  );
  const frame = () => document.querySelector<HTMLElement>('[data-slot="table-container"]')!;

  it("becomes a tab stop when it is wider than its frame", () => {
    setWidths(900, 400);
    render(table);
    expect(frame().tabIndex).toBe(0);
  });

  it("adds no tab stop when it fits", () => {
    setWidths(400, 400);
    render(table);
    expect(frame().hasAttribute("tabindex")).toBe(false);
  });
});
