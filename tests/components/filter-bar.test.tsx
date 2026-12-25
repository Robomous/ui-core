/**
 * FilterBar in jsdom: the roles and names a screen reader meets, what each kind of filter writes
 * into `values`, removal by pointer and by keyboard with focus kept in the row, the toolbar's keys,
 * focus returning from an editor, controlled and uncontrolled use, the settled result count, and
 * the URL through `useFilterBarParams`. Popover anchoring, motion and layout are held by
 * tests/browser/filter-bar.spec.ts.
 */
import * as React from "react";
import { act, render, renderHook, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  FilterBar,
  useFilterBarParams,
  type FilterBarFilter,
  type FilterBarValues,
} from "../../src/components/filter-bar";

afterEach(() => {
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

const filters: FilterBarFilter[] = [
  {
    id: "status",
    label: "Status",
    type: "options",
    quick: true,
    options: [
      { value: "paid", label: "Paid", count: 12 },
      { value: "overdue", label: "Overdue", count: 3 },
      { value: "draft", label: "Draft", count: 0 },
    ],
  },
  {
    id: "date",
    label: "Date",
    type: "date-range",
    quick: true,
    presets: [
      {
        value: "7d",
        label: "Last 7 days",
        range: () => ({ from: "2026-12-05", to: "2026-12-11" }),
      },
    ],
  },
  {
    id: "amount",
    label: "Amount",
    type: "number-range",
    quick: true,
    presets: [{ label: "Under 5,000", max: 5000 }],
  },
  {
    id: "client",
    label: "Client",
    type: "options",
    options: [
      { value: "delta", label: "Delta" },
      { value: "polar", label: "Polar" },
    ],
  },
  {
    id: "site",
    label: "Site",
    type: "options",
    multiple: false,
    options: [
      { value: "mty", label: "Monterrey" },
      { value: "gdl", label: "Guadalajara" },
    ],
  },
];

function setup(props: Partial<React.ComponentProps<typeof FilterBar>> = {}) {
  const onValuesChange = vi.fn<(values: FilterBarValues) => void>();
  const user = userEvent.setup();
  const view = render(
    <FilterBar filters={filters} onValuesChange={onValuesChange} locale="en-US" {...props} />,
  );
  return { user, onValuesChange, ...view };
}

const toolbar = () => screen.getByRole("toolbar", { name: "Filters" });
const inToolbar = (name: string | RegExp) => within(toolbar()).getByRole("button", { name });

describe("FilterBar", () => {
  it("is a search field, a toolbar of pills with «+ Filter», and a disabled Clear all", () => {
    setup();
    expect(screen.getByRole("searchbox", { name: "Search" })).toBeTruthy();
    for (const name of ["Status", "Date", "Amount", "Filter"]) {
      expect(inToolbar(name).getAttribute("type")).toBe("button");
    }
    // Only the quick filters are pills; the others wait in the menu.
    expect(within(toolbar()).queryByRole("button", { name: "Client" })).toBeNull();
    expect(inToolbar("Status").getAttribute("aria-haspopup")).toBe("dialog");
    expect(inToolbar("Filter").getAttribute("aria-haspopup")).toBe("menu");
    expect(screen.getByRole("button", { name: "Clear all" })).toHaveProperty("disabled", true);
  });

  it("is one Tab stop, moved by the arrows, Home and End", async () => {
    const { user } = setup();
    const stops = within(toolbar())
      .getAllByRole("button")
      .filter((button) => button.tabIndex === 0);
    expect(stops).toHaveLength(1);
    await user.click(screen.getByRole("searchbox"));
    await user.tab();
    expect(document.activeElement).toBe(inToolbar("Status"));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(inToolbar("Date"));
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(inToolbar("Filter"));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(inToolbar("Filter"));
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(inToolbar("Status"));
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(inToolbar("Status"));
    // The last item focused is the one Tab comes back to.
    await user.keyboard("{ArrowRight}");
    await user.tab({ shift: true });
    await user.tab();
    expect(document.activeElement).toBe(inToolbar("Date"));
  });

  describe("an options filter", () => {
    it("opens a named checklist with its search focused, and checks several values in order", async () => {
      const { user, onValuesChange } = setup();
      await user.click(inToolbar("Status"));
      const dialog = screen.getByRole("dialog", { name: "Status" });
      expect(document.activeElement).toBe(
        within(dialog).getByRole("combobox", { name: "Search Status" }),
      );
      const list = within(dialog).getByRole("listbox", { name: "Status" });
      await user.click(within(list).getByRole("option", { name: /Overdue/ }));
      expect(onValuesChange).toHaveBeenLastCalledWith({ status: ["overdue"] });
      await user.click(within(list).getByRole("option", { name: /Paid/ }));
      // Kept in the order of the options, not the order they were picked.
      expect(onValuesChange).toHaveBeenLastCalledWith({ status: ["paid", "overdue"] });
      expect(within(list).getByRole("option", { name: /Paid/ }).getAttribute("aria-checked")).toBe(
        "true",
      );
      expect(within(dialog).getByText("2 selected")).toBeTruthy();
      // The pill has turned into a chip that says every value.
      expect(inToolbar("Status: Paid, Overdue")).toBeTruthy();
      await user.click(within(list).getByRole("option", { name: /Paid/ }));
      expect(onValuesChange).toHaveBeenLastCalledWith({ status: ["overdue"] });
    });

    it("shows the count of each option and narrows by the search", async () => {
      const { user } = setup();
      await user.click(inToolbar("Status"));
      const dialog = screen.getByRole("dialog", { name: "Status" });
      expect(within(dialog).getByRole("option", { name: /Paid/ }).textContent).toContain("12");
      await user.keyboard("draf");
      expect(within(dialog).getAllByRole("option")).toHaveLength(1);
    });

    it("shows and names two values, and describes the chip with all of them", () => {
      setup({ defaultValues: { status: ["paid", "overdue", "draft"] } });
      // The name is the visible text (WCAG 2.5.3); the "+1" is spelled out in the description.
      const chip = inToolbar("Status: Paid, Overdue +1");
      const description = chip
        .getAttribute("aria-describedby")!
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent)
        .join(". ");
      expect(description).toBe("Paid, Overdue, Draft. Enter edits the filter. Delete removes it.");
    });

    it("with multiple off, keeps one value and closes on a choice", async () => {
      const { user, onValuesChange } = setup({ defaultValues: { site: ["mty"] } });
      await user.click(inToolbar("Site: Monterrey"));
      await user.click(screen.getByRole("option", { name: /Guadalajara/ }));
      expect(onValuesChange).toHaveBeenLastCalledWith({ site: ["gdl"] });
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(document.activeElement).toBe(inToolbar("Site: Guadalajara"));
    });
  });

  describe("a date-range filter", () => {
    it("sets a preset, then a custom range that starts from it", async () => {
      const { user, onValuesChange } = setup();
      await user.click(inToolbar("Date"));
      const dialog = screen.getByRole("dialog", { name: "Date" });
      await user.click(within(dialog).getByRole("radio", { name: "Last 7 days" }));
      expect(onValuesChange).toHaveBeenLastCalledWith({ date: { preset: "7d" } });
      expect(inToolbar("Date: Last 7 days")).toBeTruthy();
      await user.click(within(dialog).getByRole("radio", { name: "Custom range" }));
      expect(onValuesChange).toHaveBeenLastCalledWith({
        date: { from: "2026-12-05", to: "2026-12-11" },
      });
      // The calendar opens on the range's month, and a click on a day starts a new range.
      expect(within(dialog).getByRole("grid", { name: "December 2026" })).toBeTruthy();
      await user.click(within(dialog).getByRole("button", { name: /^Tuesday, December 1, 2026/ }));
      expect(onValuesChange).toHaveBeenLastCalledWith({ date: { from: "2026-12-01" } });
      await user.click(within(dialog).getByRole("button", { name: /^Friday, December 11, 2026/ }));
      expect(onValuesChange).toHaveBeenLastCalledWith({
        date: { from: "2026-12-01", to: "2026-12-11" },
      });
      expect(inToolbar("Date: Dec 1 – Dec 11")).toBeTruthy();
    });

    it("names the two ends of the custom range for a screen reader", async () => {
      const { user } = setup({ defaultValues: { date: { from: "2026-12-01", to: "2026-12-11" } } });
      await user.click(inToolbar(/^Date:/));
      const dialog = screen.getByRole("dialog", { name: "Date" });
      expect(within(dialog).getByRole("button", { name: /, From$/ })).toBeTruthy();
      expect(within(dialog).getByRole("button", { name: /, To$/ })).toBeTruthy();
    });

    it("says so when a link gives it a range whose first day is after its last", async () => {
      const { user } = setup({ defaultValues: { date: { from: "2026-12-11", to: "2026-12-01" } } });
      await user.click(inToolbar(/^Date:/));
      expect(screen.getByRole("alert").textContent).toBe(
        "From is after To, so nothing will match.",
      );
    });

    it("goes back to no constraint with Any date", async () => {
      const { user, onValuesChange } = setup({ defaultValues: { date: { preset: "7d" } } });
      await user.click(inToolbar("Date: Last 7 days"));
      await user.click(screen.getByRole("radio", { name: "Any date" }));
      expect(onValuesChange).toHaveBeenLastCalledWith({});
    });
  });

  describe("a number-range filter", () => {
    it("sets a quick range, and a minimum and a maximum, and flags min above max", async () => {
      const { user, onValuesChange } = setup();
      await user.click(inToolbar("Amount"));
      const dialog = screen.getByRole("dialog", { name: "Amount" });
      await user.click(within(dialog).getByRole("radio", { name: "Under 5,000" }));
      expect(onValuesChange).toHaveBeenLastCalledWith({ amount: { max: 5000 } });
      expect(inToolbar("Amount: Under 5,000")).toBeTruthy();
      const min = within(dialog).getByRole("textbox", { name: "Minimum" });
      await user.type(min, "9000");
      await user.tab();
      expect(onValuesChange).toHaveBeenLastCalledWith({ amount: { min: 9000, max: 5000 } });
      expect(within(dialog).getByRole("alert").textContent).toBe(
        "The minimum is above the maximum, so nothing will match.",
      );
      expect(min.getAttribute("aria-invalid")).toBe("true");
      expect(inToolbar("Amount: 9,000 – 5,000")).toBeTruthy();
    });

    it("names the stepper buttons from their field", async () => {
      const { user } = setup();
      await user.click(inToolbar("Amount"));
      expect(screen.getByRole("button", { name: "Increase Maximum" })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Decrease Minimum" })).toBeTruthy();
    });
  });

  describe("removing a filter", () => {
    it("by its × turns a quick chip back into its pill and keeps focus on it", async () => {
      const { user, onValuesChange } = setup({
        defaultValues: { status: ["paid"], site: ["mty"] },
      });
      await user.click(screen.getByRole("button", { name: "Remove Status filter" }));
      expect(onValuesChange).toHaveBeenLastCalledWith({ site: ["mty"] });
      expect(document.activeElement).toBe(inToolbar("Status"));
    });

    it("by its × takes a chip that is not quick out, and focus to the next item", async () => {
      const { user } = setup({ defaultValues: { client: ["delta"], site: ["mty"] } });
      await user.click(screen.getByRole("button", { name: "Remove Client filter" }));
      expect(within(toolbar()).queryByRole("button", { name: /^Client/ })).toBeNull();
      expect(document.activeElement).toBe(inToolbar("Site: Monterrey"));
    });

    it("keeps the × out of the Tab order: Delete and Backspace do the same", () => {
      setup({ defaultValues: { status: ["paid"] } });
      expect(screen.getByRole("button", { name: "Remove Status filter" }).tabIndex).toBe(-1);
      const chip = inToolbar("Status: Paid");
      expect(chip.getAttribute("aria-keyshortcuts")).toBe("Delete Backspace");
      expect(document.getElementById(chip.getAttribute("aria-describedby")!)?.textContent).toBe(
        "Enter edits the filter. Delete removes it.",
      );
    });

    it("with Delete on a quick chip leaves focus on its pill", async () => {
      const { user, onValuesChange } = setup({ defaultValues: { status: ["paid"] } });
      inToolbar("Status: Paid").focus();
      await user.keyboard("{Delete}");
      expect(onValuesChange).toHaveBeenLastCalledWith({});
      expect(document.activeElement).toBe(inToolbar("Status"));
      // A pill with nothing to remove ignores the key.
      await user.keyboard("{Backspace}");
      expect(onValuesChange).toHaveBeenCalledTimes(1);
    });

    it("with Backspace on the last chip moves focus to the previous item", async () => {
      const { user } = setup({ defaultValues: { client: ["delta"], site: ["gdl"] } });
      inToolbar("Site: Guadalajara").focus();
      await user.keyboard("{Backspace}");
      expect(document.activeElement).toBe(inToolbar("Filter"));
      await user.keyboard("{ArrowLeft}");
      expect(document.activeElement).toBe(inToolbar("Client: Delta"));
      await user.keyboard("{Backspace}");
      expect(document.activeElement).toBe(inToolbar("Filter"));
    });
  });

  it("returns focus to the chip when Escape closes its editor", async () => {
    const { user } = setup({ defaultValues: { status: ["paid"] } });
    await user.click(inToolbar("Status: Paid"));
    expect(screen.getByRole("dialog", { name: "Status" })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(inToolbar("Status: Paid"));
  });

  it("adds a filter from «+ Filter» as an empty chip with its editor open", async () => {
    const { user, onValuesChange } = setup();
    await user.click(inToolbar("Filter"));
    const menu = screen.getByRole("menu");
    expect(within(menu).getByText("More filters")).toBeTruthy();
    await user.click(within(menu).getByRole("menuitem", { name: "Client" }));
    const dialog = await screen.findByRole("dialog", { name: "Client" });
    expect(inToolbar("Client: Choose…")).toBeTruthy();
    await user.click(within(dialog).getByRole("option", { name: "Delta" }));
    expect(onValuesChange).toHaveBeenLastCalledWith({ client: ["delta"] });
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(inToolbar("Client: Delta"));
  });

  it("drops a chip added from the menu and closed empty, and focuses «+ Filter»", async () => {
    const { user, onValuesChange } = setup();
    await user.click(inToolbar("Filter"));
    await user.click(screen.getByRole("menuitem", { name: "Client" }));
    await screen.findByRole("dialog", { name: "Client" });
    await user.keyboard("{Escape}");
    expect(within(toolbar()).queryByRole("button", { name: /^Client/ })).toBeNull();
    expect(document.activeElement).toBe(inToolbar("Filter"));
    expect(onValuesChange).not.toHaveBeenCalled();
  });

  it("keeps a seeded chip under its open editor when its last value goes, then drops it", async () => {
    // Regression: the chip existed only because it had a value, so unchecking that value pulled
    // the editor from under the reader and dropped focus on the page.
    const { user, onValuesChange } = setup({ defaultValues: { client: ["delta"] } });
    await user.click(inToolbar("Client: Delta"));
    await user.click(screen.getByRole("option", { name: "Delta" }));
    expect(onValuesChange).toHaveBeenLastCalledWith({});
    expect(screen.getByRole("dialog", { name: "Client" })).toBeTruthy();
    expect(inToolbar("Client: Choose…")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(within(toolbar()).queryByRole("button", { name: /^Client/ })).toBeNull();
    expect(document.activeElement).toBe(inToolbar("Filter"));
  });

  it("drops a single-choice chip whose one value is unchosen, and focuses «+ Filter»", async () => {
    const { user, onValuesChange } = setup();
    await user.click(inToolbar("Filter"));
    await user.click(screen.getByRole("menuitem", { name: "Site" }));
    await user.click(await screen.findByRole("option", { name: "Monterrey" }));
    expect(document.activeElement).toBe(inToolbar("Site: Monterrey"));
    await user.click(inToolbar("Site: Monterrey"));
    await user.click(screen.getByRole("option", { name: "Monterrey" }));
    expect(onValuesChange).toHaveBeenLastCalledWith({});
    expect(within(toolbar()).queryByRole("button", { name: /^Site/ })).toBeNull();
    expect(document.activeElement).toBe(inToolbar("Filter"));
  });

  it("tells apart two options that share a label, from the keyboard", async () => {
    // Regression: options were keyed by their label, so the arrows could not reach the second.
    const onValuesChange = vi.fn();
    const user = userEvent.setup();
    render(
      <FilterBar
        showSearch={false}
        onValuesChange={onValuesChange}
        filters={[
          {
            id: "who",
            label: "Owner",
            type: "options",
            quick: true,
            options: [
              { value: "a1", label: "Ana García", description: "Operations" },
              { value: "a2", label: "Ana García", description: "Sales" },
            ],
          },
        ]}
      />,
    );
    await user.click(inToolbar("Owner"));
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith({ who: ["a2"] });
    await user.keyboard("sales");
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });

  it("reads a preset the filter does not define as no constraint", () => {
    setup({ defaultValues: { date: { preset: "from-a-hand-edited-link" } } });
    expect(inToolbar("Date")).toBeTruthy();
    expect(within(toolbar()).queryByRole("button", { name: /^Date:/ })).toBeNull();
  });

  it("shows an applied filter's values in the menu", async () => {
    const { user } = setup({ defaultValues: { client: ["polar"] } });
    await user.click(inToolbar("Filter"));
    expect(screen.getByRole("menuitem", { name: "Client Polar" })).toBeTruthy();
  });

  it("stays as it is told when controlled, and reports each change", async () => {
    const onValuesChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <FilterBar filters={filters} values={{}} onValuesChange={onValuesChange} />,
    );
    await user.click(inToolbar("Status"));
    await user.click(screen.getByRole("option", { name: /Paid/ }));
    expect(onValuesChange).toHaveBeenLastCalledWith({ status: ["paid"] });
    expect(within(toolbar()).queryByRole("button", { name: /^Status:/ })).toBeNull();
    rerender(
      <FilterBar
        filters={filters}
        values={{ status: ["draft"] }}
        onValuesChange={onValuesChange}
      />,
    );
    expect(inToolbar("Status: Draft")).toBeTruthy();
  });

  it("controls and clears the search text, with Clear all", async () => {
    const onQueryChange = vi.fn();
    const { user, onValuesChange } = setup({
      defaultValues: { status: ["paid"] },
      onQueryChange,
    });
    const search = screen.getByRole("searchbox", { name: "Search" });
    await user.type(search, "ab");
    expect(onQueryChange).toHaveBeenLastCalledWith("ab");
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onValuesChange).toHaveBeenLastCalledWith({});
    expect(onQueryChange).toHaveBeenLastCalledWith("");
    expect(document.activeElement).toBe(search);
    expect(screen.getByRole("button", { name: "Clear all" })).toHaveProperty("disabled", true);
  });

  it("shows the result count and speaks it once it settles, not on arrival", () => {
    vi.useFakeTimers();
    const { rerender } = render(<FilterBar filters={filters} resultCount={26} totalCount={128} />);
    expect(screen.getByText("26 of 128 results")).toBeTruthy();
    const status = screen.getByRole("status");
    act(() => vi.advanceTimersByTime(1000));
    expect(status.textContent).toBe("");
    rerender(<FilterBar filters={filters} resultCount={20} totalCount={128} />);
    rerender(<FilterBar filters={filters} resultCount={12} totalCount={128} />);
    act(() => vi.advanceTimersByTime(400));
    expect(status.textContent).toBe("");
    act(() => vi.advanceTimersByTime(200));
    expect(status.textContent).toBe("12 of 128 results");
  });

  it("draws every word from a prop, for another language", async () => {
    const user = userEvent.setup();
    render(
      <FilterBar
        filters={filters}
        defaultValues={{ status: ["paid"] }}
        resultCount={3}
        searchLabel="Buscar"
        filtersLabel="Filtros"
        addLabel="Filtro"
        clearAllLabel="Limpiar todo"
        removeLabel={(filter) => `Quitar ${filter}`}
        resultsLabel={(count) => `${count} resultados`}
        optionsSearchLabel={(filter) => `Buscar ${filter}`}
      />,
    );
    expect(screen.getByRole("searchbox", { name: "Buscar" })).toBeTruthy();
    const bar = screen.getByRole("toolbar", { name: "Filtros" });
    expect(within(bar).getByRole("button", { name: "Filtro" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Quitar Status" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Limpiar todo" })).toBeTruthy();
    expect(screen.getByText("3 resultados")).toBeTruthy();
    await user.click(within(bar).getByRole("button", { name: "Status: Paid" }));
    expect(screen.getByRole("combobox", { name: "Buscar Status" })).toBeTruthy();
  });

  it("hides the search field with showSearch off", () => {
    setup({ showSearch: false });
    expect(screen.queryByRole("searchbox")).toBeNull();
  });
});

describe("useFilterBarParams", () => {
  it("reads every kind of filter from the address, and nothing else", () => {
    window.history.replaceState(
      null,
      "",
      "/orders?status=paid&status=overdue&date=2026-12-01..&amount=..5000&page=2&q=robot",
    );
    const { result } = renderHook(() => useFilterBarParams(filters, { queryParam: "q" }));
    expect(result.current.values).toEqual({
      status: ["paid", "overdue"],
      date: { from: "2026-12-01" },
      amount: { max: 5000 },
    });
    expect(result.current.query).toBe("robot");
  });

  it("writes its own parameters in place, and keeps the rest of the address", () => {
    window.history.replaceState(null, "", "/orders?status=paid&page=2#top");
    const { result } = renderHook(() => useFilterBarParams(filters));
    act(() =>
      result.current.onValuesChange({
        status: ["paid", "draft"],
        date: { preset: "7d" },
        amount: { min: 100, max: 900 },
      }),
    );
    expect(window.location.search).toBe("?status=paid&status=draft&page=2&date=7d&amount=100..900");
    expect(window.location.hash).toBe("#top");
    expect(result.current.values.status).toEqual(["paid", "draft"]);
    expect(result.current.query).toBeUndefined();
    expect(result.current.onQueryChange).toBeUndefined();
  });

  it("keeps a FilterBar in the URL, search text included", async () => {
    window.history.replaceState(null, "", "/orders?client=delta");
    const user = userEvent.setup();
    function Orders() {
      const params = useFilterBarParams(filters, { queryParam: "q" });
      return <FilterBar filters={filters} {...params} />;
    }
    render(<Orders />);
    expect(inToolbar("Client: Delta")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Remove Client filter" }));
    expect(window.location.search).toBe("");
    await user.type(screen.getByRole("searchbox"), "ab");
    expect(window.location.search).toBe("?q=ab");
    act(() => {
      window.history.replaceState(null, "", "/orders?site=gdl");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(inToolbar("Site: Guadalajara")).toBeTruthy();
    expect(screen.getByRole("searchbox")).toHaveProperty("value", "");
  });
});
