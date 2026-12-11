import * as React from "react";
import { act, render, renderHook, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  FilterParamsBar,
  useFilterParams,
  type FilterDefinition,
} from "../../src/components/filter-params";

afterEach(() => window.history.replaceState(null, "", "/"));

/** What a browser does on Back or Forward: the URL changes, then `popstate` fires. */
function navigateBack(url: string) {
  act(() => {
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
}

describe("useFilterParams", () => {
  it("reads the named parameters from the address on first render", () => {
    window.history.replaceState(null, "", "/runs?site=gdl&page=2");
    const { result } = renderHook(() => useFilterParams(["site", "status"]));
    expect(result.current[0].site).toBe("gdl");
    expect(result.current[0].status).toBeUndefined();
    expect(result.current[0]).not.toHaveProperty("page");
  });

  it("writes only the named parameters and keeps the rest of the address, hash included", () => {
    window.history.replaceState(null, "", "/runs?page=2&site=gdl&sort=name#row-7");
    const { result } = renderHook(() => useFilterParams(["site", "status"]));
    act(() => result.current[1]({ site: undefined, status: "error" }));
    expect(window.location.pathname).toBe("/runs");
    expect(window.location.search).toBe("?page=2&sort=name&status=error");
    expect(window.location.hash).toBe("#row-7");
    expect(result.current[0]).toEqual({ site: undefined, status: "error" });
  });

  it("replaces the history entry instead of pushing one, and keeps history.state", () => {
    window.history.replaceState({ scroll: 120 }, "", "/runs");
    const entries = window.history.length;
    const push = vi.spyOn(window.history, "pushState");
    const { result } = renderHook(() => useFilterParams(["site"]));
    act(() => result.current[1]({ site: "mty" }));
    expect(window.history.length).toBe(entries);
    expect(push).not.toHaveBeenCalled();
    expect(window.history.state).toEqual({ scroll: 120 });
    expect(window.location.search).toBe("?site=mty");
    push.mockRestore();
  });

  it("removes a parameter whose value is cleared, and leaves no bare question mark", () => {
    window.history.replaceState(null, "", "/runs?site=gdl");
    const { result } = renderHook(() => useFilterParams(["site"]));
    act(() => result.current[1]({ site: undefined }));
    expect(window.location.search).toBe("");
    expect(window.location.href.endsWith("/runs")).toBe(true);
  });

  it("resynchronises on popstate", () => {
    window.history.replaceState(null, "", "/runs?site=gdl");
    const { result } = renderHook(() => useFilterParams(["site", "status"]));
    navigateBack("/runs?status=error");
    expect(result.current[0]).toEqual({ site: undefined, status: "error" });
  });

  it("stops listening for popstate once unmounted", () => {
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    const { unmount } = renderHook(() => useFilterParams(["site"]));
    const added = add.mock.calls.filter(([type]) => type === "popstate");
    expect(added).toHaveLength(1);
    unmount();
    expect(remove).toHaveBeenCalledWith("popstate", added[0]?.[1]);
    add.mockRestore();
    remove.mockRestore();
  });

  it("does not resynchronise on anything but popstate", () => {
    window.history.replaceState(null, "", "/runs?site=gdl");
    const { result } = renderHook(() => useFilterParams(["site"]));
    act(() => window.history.replaceState(null, "", "/runs?site=mty"));
    expect(result.current[0].site).toBe("gdl");
  });

  it("keeps the same setter between renders while the ids are the same", () => {
    const { result, rerender } = renderHook(({ ids }) => useFilterParams(ids), {
      initialProps: { ids: ["site", "status"] },
    });
    const setter = result.current[1];
    rerender({ ids: ["site", "status"] });
    expect(result.current[1]).toBe(setter);
  });
});

describe("useFilterParams and server rendering", () => {
  const filters: FilterDefinition[] = [
    {
      id: "site",
      label: "Site",
      options: [
        { value: "mty", label: "Monterrey DC-2" },
        { value: "gdl", label: "Guadalajara Hub" },
      ],
    },
  ];

  function Bar() {
    const [values, setValues] = useFilterParams(["site"]);
    return <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />;
  }

  it("hydrates server markup without a mismatch, then shows the address's filters", async () => {
    // The server has no address with filters in it: render its markup from a bare URL.
    window.history.replaceState(null, "", "/runs");
    const html = renderToString(<Bar />);
    expect(html).not.toContain("Guadalajara Hub");

    // The browser opens the same page on a URL that carries a filter.
    window.history.replaceState(null, "", "/runs?site=gdl");
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);

    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const recoverable = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(container, <Bar />, { onRecoverableError: recoverable });
      });

      expect(recoverable).not.toHaveBeenCalled();
      expect(errors).not.toHaveBeenCalled();
      await waitFor(() => expect(container.textContent).toContain("Guadalajara Hub"));
    } finally {
      errors.mockRestore();
      act(() => root?.unmount());
      container.remove();
    }
  });

  it("shows the address's filters from the first render when there is nothing to hydrate", () => {
    window.history.replaceState(null, "", "/runs?site=gdl");
    render(<Bar />);
    expect(screen.getAllByText("Guadalajara Hub").length).toBeGreaterThan(0);
  });

  it("returns the same object until the address changes, and tells every mounted hook about a write", () => {
    window.history.replaceState(null, "", "/runs?site=gdl");
    const first = renderHook(() => useFilterParams(["site"]));
    const second = renderHook(() => useFilterParams(["site"]));
    const before = first.result.current[0];
    first.rerender();
    expect(first.result.current[0]).toBe(before);
    act(() => first.result.current[1]({ site: "mty" }));
    expect(second.result.current[0]).toEqual({ site: "mty" });
  });
});

describe("useFilterParams with a filter that holds several values", () => {
  it("reads a multiple id as a list and writes it back comma-separated", () => {
    window.history.replaceState(null, "", "/runs?status=running,paused&site=a,b&page=2");
    const { result } = renderHook(() =>
      useFilterParams(["site", "status"], { multiple: ["status"] }),
    );
    expect(result.current[0]).toEqual({ site: "a,b", status: ["running", "paused"] });
    act(() => result.current[1]({ site: "a,b", status: ["failed", "running"] }));
    expect(window.location.search).toBe("?status=failed,running&site=a,b&page=2");
    expect(result.current[0].status).toEqual(["failed", "running"]);
  });

  it("removes a multiple id whose list is emptied", () => {
    window.history.replaceState(null, "", "/runs?status=running");
    const { result } = renderHook(() => useFilterParams(["status"], { multiple: ["status"] }));
    expect(result.current[0].status).toEqual(["running"]);
    act(() => result.current[1]({ status: [] }));
    expect(window.location.search).toBe("");
  });
});

const site: FilterDefinition = {
  id: "site",
  label: "Site",
  options: [
    { value: "mty", label: "Monterrey DC-2" },
    { value: "gdl", label: "Guadalajara Hub" },
  ],
};
const status: FilterDefinition = {
  id: "status",
  label: "Status",
  options: [
    { value: "error", label: "Error" },
    { value: "ok", label: "Healthy" },
  ],
  suggestion: "error",
};
const zone: FilterDefinition = {
  id: "zone",
  label: "Zone",
  multiple: true,
  options: [
    { value: "a", label: "A · Inbound", short: "A" },
    { value: "b", label: "B · Picking", short: "B" },
    { value: "c", label: "C · Packing", short: "C" },
  ],
};
const team: FilterDefinition = {
  id: "team",
  label: "Team",
  options: [{ value: "acme", label: "Acme" }],
  readonly: true,
  note: "Set by the workspace.",
};
const filters = [site, status, zone, team];

const filterButton = () => screen.getByRole("button", { name: "Filter" });
const toolbar = () => screen.getByRole("toolbar", { name: "Filters" });
const said = () =>
  screen
    .getAllByRole("status")
    .map((node) => node.textContent)
    .filter(Boolean);

/** Open the Filter menu and step into one filter's values. */
async function openValues(filter: string) {
  await userEvent.click(filterButton());
  await userEvent.click(await screen.findByRole("option", { name: new RegExp(`^${filter}`) }));
  return screen.findByRole("combobox", { name: `Search ${filter} options` });
}

describe("FilterParamsBar in the URL", () => {
  function Bar() {
    const [values, setValues] = useFilterParams(["site", "zone"], { multiple: ["zone"] });
    return <FilterParamsBar filters={[site, zone]} values={values} onValuesChange={setValues} />;
  }

  it("picking an option writes it to the address and keeps unrelated state", async () => {
    window.history.replaceState({ k: 1 }, "", "/runs?page=2#top");
    render(<Bar />);
    await openValues("Site");
    await userEvent.click(screen.getByRole("option", { name: "Monterrey DC-2" }));
    expect(window.location.search).toBe("?page=2&site=mty");
    expect(window.location.hash).toBe("#top");
    expect(window.history.state).toEqual({ k: 1 });
  });

  it("keeps several values of a multiple filter in one parameter", async () => {
    window.history.replaceState(null, "", "/runs?zone=c");
    render(<Bar />);
    expect(screen.getByRole("button", { name: "Zone C: C · Packing" })).toBeTruthy();
    await openValues("Zone");
    await userEvent.click(screen.getByRole("option", { name: "A · Inbound" }));
    expect(window.location.search).toBe("?zone=a,c");
    expect(
      screen.getByRole("button", { name: "Zone A, C: A · Inbound, C · Packing" }),
    ).toBeTruthy();
  });
});

describe("FilterParamsBar: the Filter menu", () => {
  it("opens a dialog named Filter, with focus in a search over the filters", async () => {
    render(<FilterParamsBar filters={filters} defaultValues={{ zone: ["a", "b"] }} />);
    await userEvent.click(filterButton());
    expect(await screen.findByRole("dialog", { name: "Filter" })).toBeTruthy();
    const search = screen.getByRole("combobox", { name: "Filter by" });
    expect(document.activeElement).toBe(search);
    expect(search.getAttribute("placeholder")).toBe("Filter by site, status, zone…");
    // One row per filter that can change, with what it holds now; readonly Team is not offered.
    expect(
      within(screen.getByRole("listbox", { name: "Filter by" }))
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Site Any", "Status Any", "Zone A, B"]);
  });

  it("steps into a filter's values, and back with the button or Backspace", async () => {
    render(<FilterParamsBar filters={filters} />);
    const search = await openValues("Site");
    await waitFor(() => expect(document.activeElement).toBe(search));
    expect(screen.getByRole("listbox", { name: "Site options" })).toBeTruthy();
    expect(screen.getByText("Pick one")).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: /^Back to all filters/ }));
    const top = await screen.findByRole("combobox", { name: "Filter by" });
    await waitFor(() => expect(document.activeElement).toBe(top));

    await userEvent.click(screen.getByRole("option", { name: /^Zone/ }));
    await screen.findByRole("combobox", { name: "Search Zone options" });
    expect(screen.getByText("Pick any")).toBeTruthy();
    await userEvent.keyboard("{Backspace}");
    expect(await screen.findByRole("combobox", { name: "Filter by" })).toBeTruthy();
  });

  it("jumps straight to values when the reader types", async () => {
    render(<FilterParamsBar filters={filters} />);
    await userEvent.click(filterButton());
    await screen.findByRole("combobox", { name: "Filter by" });
    await userEvent.keyboard("Guad");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Guadalajara Hub",
    ]);
    expect(said()).toEqual(["1 option"]);
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Site Guadalajara Hub" })).toBeTruthy();
  });

  it("closes on Escape, changes nothing and returns focus to Filter", async () => {
    const onValuesChange = vi.fn();
    render(<FilterParamsBar filters={filters} onValuesChange={onValuesChange} />);
    await openValues("Site");
    await userEvent.keyboard("Guad{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(filterButton());
    expect(onValuesChange).not.toHaveBeenCalled();
  });

  it("applies a single value, closes and returns focus to Filter, announcing what it did", async () => {
    const onValuesChange = vi.fn();
    render(<FilterParamsBar filters={filters} onValuesChange={onValuesChange} />);
    await openValues("Site");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onValuesChange).toHaveBeenLastCalledWith({ site: "gdl" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(filterButton());
    expect(screen.getByRole("button", { name: "Site Guadalajara Hub" })).toBeTruthy();
    expect(said()).toEqual(["Site filter set to Guadalajara Hub."]);
  });

  it("keeps a multiple filter open while values are picked, and emits them in option order", async () => {
    const onValuesChange = vi.fn();
    render(<FilterParamsBar filters={filters} onValuesChange={onValuesChange} />);
    await openValues("Zone");
    await userEvent.click(screen.getByRole("option", { name: "C · Packing" }));
    await userEvent.click(screen.getByRole("option", { name: "A · Inbound" }));
    expect(onValuesChange).toHaveBeenLastCalledWith({ zone: ["a", "c"] });
    expect(screen.getByRole("dialog", { name: "Filter" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "A · Inbound" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    expect(screen.getByRole("option", { name: "B · Picking" }).getAttribute("aria-checked")).toBe(
      "false",
    );
    expect(said()).toContain("Zone filter set to A · Inbound, C · Packing.");
    // The token sums the filter up; its name carries every value.
    const token = screen.getByRole("button", { name: "Zone A, C: A · Inbound, C · Packing" });
    expect(token.textContent).toBe("Zone A, C");
  });

  it("clears a single filter when its applied value is picked again", async () => {
    const onValuesChange = vi.fn();
    render(
      <FilterParamsBar
        filters={filters}
        defaultValues={{ site: "gdl" }}
        onValuesChange={onValuesChange}
      />,
    );
    await openValues("Site");
    const applied = screen.getByRole("option", { name: "Guadalajara Hub" });
    expect(applied.getAttribute("aria-checked")).toBe("true");
    await userEvent.click(applied);
    expect(onValuesChange).toHaveBeenLastCalledWith({ site: undefined });
    expect(said()).toEqual(["Site filter removed."]);
  });

  it("announces that no value matches, and recovers when the search is cleared", async () => {
    render(<FilterParamsBar filters={filters} />);
    const search = await openValues("Site");
    expect(said()).toEqual(["2 options"]);
    await userEvent.type(search, "zzz");
    expect(said()).toEqual(["No matches."]);
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    await userEvent.clear(search);
    expect(said()).toEqual(["2 options"]);
  });
});

describe("FilterParamsBar: tokens", () => {
  it("draws one token per filter, however many values it holds", () => {
    render(
      <FilterParamsBar
        filters={[...filters, { ...zone, id: "dock", label: "Dock" }]}
        defaultValues={{ zone: ["a", "b", "c"], dock: ["a", "b"], site: "mty" }}
      />,
    );
    const names = within(toolbar())
      .getAllByRole("button", { name: /^(Site|Zone|Dock) / })
      .map((button) => [button.getAttribute("aria-label"), button.textContent]);
    expect(names).toEqual([
      ["Site Monterrey DC-2", "Site Monterrey DC-2"],
      ["Zone A, B, C: A · Inbound, B · Picking, C · Packing", "Zone A, B, C"],
      ["Dock A, B: A · Inbound, B · Picking", "Dock A, B"],
    ]);
  });

  it("is an APG toolbar: one tab stop, and arrows, Home and End move between its parts", async () => {
    render(<FilterParamsBar filters={filters} defaultValues={{ site: "mty", zone: ["a"] }} />);
    const tabbable = within(toolbar())
      .getAllByRole("button")
      .filter((button) => button.tabIndex === 0);
    expect(tabbable).toEqual([filterButton()]);

    act(() => filterButton().focus());
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Site Monterrey DC-2");
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Zone A: A · Inbound");
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Clear" }));
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(filterButton());
    // The stop moves with focus, so Tab out and back lands where the reader left.
    await userEvent.keyboard("{ArrowRight}");
    expect(
      screen.getByRole("button", { name: "Site Monterrey DC-2" }).getAttribute("tabindex"),
    ).toBe("0");
    expect(filterButton().getAttribute("tabindex")).toBe("-1");
  });

  it("removes a focused token with Delete or Backspace, moving focus to its neighbour", async () => {
    const onValuesChange = vi.fn();
    render(
      <FilterParamsBar
        filters={filters}
        defaultValues={{ site: "mty", zone: ["a"] }}
        onValuesChange={onValuesChange}
      />,
    );
    const siteToken = screen.getByRole("button", { name: "Site Monterrey DC-2" });
    expect(siteToken.getAttribute("aria-keyshortcuts")).toBe("Delete Backspace");
    act(() => siteToken.focus());
    await userEvent.keyboard("{Delete}");
    expect(onValuesChange).toHaveBeenLastCalledWith({ site: undefined, zone: ["a"] });
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Zone A: A · Inbound");
    expect(said()).toEqual(["Site filter removed."]);

    await userEvent.keyboard("{Backspace}");
    expect(screen.queryByRole("button", { name: /^Zone / })).toBeNull();
    expect(document.activeElement).toBe(filterButton());
  });

  it("describes each token with how to use it from the keyboard", () => {
    render(<FilterParamsBar filters={filters} defaultValues={{ site: "mty" }} />);
    const token = screen.getByRole("button", { name: "Site Monterrey DC-2" });
    const described = token.getAttribute("aria-describedby");
    expect(document.getElementById(described ?? "")?.textContent).toBe(
      "Enter edits it. Delete removes it.",
    );
  });

  it("removes a token with its remove button and keeps focus in the row", async () => {
    render(<FilterParamsBar filters={filters} defaultValues={{ site: "mty", status: "ok" }} />);
    const remove = screen.getByRole("button", { name: "Remove Site filter" });
    expect(remove.tabIndex).toBe(-1);
    await userEvent.click(remove);
    expect(screen.queryByRole("button", { name: /^Site / })).toBeNull();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Status Healthy");
  });

  it("opens its own editor, which replaces a single value and closes", async () => {
    const onValuesChange = vi.fn();
    render(
      <FilterParamsBar
        filters={filters}
        defaultValues={{ site: "mty" }}
        onValuesChange={onValuesChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Site Monterrey DC-2" }));
    expect(await screen.findByRole("dialog", { name: "Edit Site filter" })).toBeTruthy();
    await userEvent.click(screen.getByRole("option", { name: "Guadalajara Hub" }));
    expect(onValuesChange).toHaveBeenLastCalledWith({ site: "gdl" });
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() =>
      expect(document.activeElement?.getAttribute("aria-label")).toBe("Site Guadalajara Hub"),
    );
  });

  it("removes the token when its editor unpicks the last value; focus goes to the neighbour", async () => {
    render(<FilterParamsBar filters={filters} defaultValues={{ status: "ok", zone: ["b"] }} />);
    await userEvent.click(screen.getByRole("button", { name: "Zone B: B · Picking" }));
    await screen.findByRole("dialog", { name: "Edit Zone filter" });
    await userEvent.click(screen.getByRole("option", { name: "B · Picking" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("button", { name: /^Zone / })).toBeNull();
    await waitFor(() =>
      expect(document.activeElement?.getAttribute("aria-label")).toBe("Status Healthy"),
    );
  });

  it("clears every filter it can with Clear, keeps a readonly one and returns focus to Filter", async () => {
    const onValuesChange = vi.fn();
    render(
      <FilterParamsBar
        filters={filters}
        defaultValues={{ site: "mty", zone: ["a"], team: "acme" }}
        onValuesChange={onValuesChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValuesChange).toHaveBeenLastCalledWith({
      site: undefined,
      zone: undefined,
      team: "acme",
    });
    expect(document.activeElement).toBe(filterButton());
    expect(said()).toEqual(["All filters cleared."]);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("applies a suggestion and moves focus to the token it became", async () => {
    render(<FilterParamsBar filters={filters} />);
    await userEvent.click(screen.getByRole("button", { name: "Apply Status Error" }));
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Status Error");
    expect(screen.queryByRole("button", { name: "Apply Status Error" })).toBeNull();
  });

  it("leaves focus alone, and says nothing, when the values change from outside", () => {
    const { rerender } = render(<FilterParamsBar filters={filters} values={{ site: "mty" }} />);
    act(() => filterButton().focus());
    rerender(<FilterParamsBar filters={filters} values={{}} />);
    expect(document.activeElement).toBe(filterButton());
    expect(said()).toEqual([]);
  });
});

describe("FilterParamsBar: readonly filters", () => {
  it("opens a readonly token's note on keyboard focus and describes the button with it", async () => {
    render(<FilterParamsBar filters={filters} defaultValues={{ team: "acme" }} />);
    const info = screen.getByRole("button", { name: "Why Team is fixed" });
    act(() => info.focus());
    await waitFor(() => expect(screen.getAllByText("Set by the workspace.")).toHaveLength(2));
    const described = info.getAttribute("aria-describedby");
    expect(document.getElementById(described ?? "")?.textContent).toBe("Set by the workspace.");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getAllByText("Set by the workspace.")).toHaveLength(1));
    expect(document.activeElement).toBe(info);
    // Delete does nothing to a readonly filter.
    await userEvent.keyboard("{Delete}");
    expect(screen.getByRole("button", { name: "Why Team is fixed" })).toBeTruthy();
  });

  it("gives a readonly token without a note no button at all", () => {
    render(
      <FilterParamsBar
        filters={[{ ...team, note: undefined }, site]}
        defaultValues={{ team: "acme" }}
      />,
    );
    expect(within(toolbar()).queryByRole("button", { name: /Team/ })).toBeNull();
    expect(within(toolbar()).queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("names every remove button for its own filter", () => {
    render(
      <FilterParamsBar
        filters={filters}
        defaultValues={{ site: "mty", status: "ok", team: "acme" }}
      />,
    );
    expect(
      screen
        .getAllByRole("button", { name: /^Remove / })
        .map((button) => button.getAttribute("aria-label")),
    ).toEqual(["Remove Site filter", "Remove Status filter"]);
  });

  it("shows no Filter button when every filter is readonly", () => {
    render(<FilterParamsBar filters={[team]} defaultValues={{ team: "acme" }} />);
    expect(screen.queryByRole("button", { name: "Filter" })).toBeNull();
  });
});

describe("FilterParamsBar: the row never wraps", () => {
  const many: FilterDefinition[] = ["a", "b", "c", "d", "e", "f", "g"].map((id) => ({
    id,
    label: id.toUpperCase(),
    options: [
      { value: "1", label: "One" },
      { value: "2", label: "Two" },
    ],
  }));
  const all = Object.fromEntries(many.map((filter) => [filter.id, "1"]));
  const shownTokens = () =>
    within(toolbar())
      .queryAllByRole("button", { name: /^[A-G] (One|Two)$/ })
      .map((button) => button.getAttribute("aria-label"));

  it("shows at most five tokens; the rest wait behind +n", () => {
    render(<FilterParamsBar filters={many} defaultValues={all} />);
    expect(shownTokens()).toEqual(["A One", "B One", "C One", "D One", "E One"]);
    expect(screen.getByRole("button", { name: "2 more filters" }).textContent).toBe("+2");
  });

  it("collapses whatever does not fit the row's width into +n", () => {
    // jsdom lays nothing out: give the row 400px, Filter 80, each token 100, +n 30, Clear 40.
    const widths = vi
      .spyOn(HTMLElement.prototype, "offsetWidth", "get")
      .mockImplementation(function (this: HTMLElement) {
        const measure = this.dataset.measure;
        if (measure === "token") return 100;
        if (measure === "more") return 30;
        if (measure === "clear") return 40;
        if (this.dataset.roving === "lead") return 80;
        return 0;
      });
    const room = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.getAttribute("role") === "toolbar" ? 400 : 0;
    });
    try {
      render(<FilterParamsBar filters={many} defaultValues={{ a: "1", b: "1", c: "1" }} />);
      // 400 - 80 Filter - 40 Clear = 280: three tokens need 300, so two fit beside +n's 30.
      expect(shownTokens()).toEqual(["A One", "B One"]);
      expect(screen.getByRole("button", { name: "1 more filter" }).textContent).toBe("+1");
    } finally {
      widths.mockRestore();
      room.mockRestore();
    }
  });

  it("lists the hidden filters behind +n, where Enter edits one and Delete removes it", async () => {
    const onValuesChange = vi.fn();
    render(<FilterParamsBar filters={many} defaultValues={all} onValuesChange={onValuesChange} />);
    await userEvent.click(screen.getByRole("button", { name: "2 more filters" }));
    expect(await screen.findByRole("dialog", { name: "2 more filters" })).toBeTruthy();
    const options = within(screen.getByRole("listbox", { name: "Hidden filters" })).getAllByRole(
      "option",
    );
    expect(options.map((option) => option.getAttribute("aria-label"))).toEqual(["F One", "G One"]);
    await waitFor(() => expect(document.activeElement).toBe(options[0]));

    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(options[1]);
    await userEvent.keyboard("{Enter}");
    const search = await screen.findByRole("combobox", { name: "Search G options" });
    await waitFor(() => expect(document.activeElement).toBe(search));
    await userEvent.click(screen.getByRole("option", { name: "Two" }));
    expect(onValuesChange).toHaveBeenLastCalledWith({ ...all, g: "2" });

    // A single pick goes back to the list, where Delete removes and focus stays in the list.
    const list = await screen.findByRole("listbox", { name: "Hidden filters" });
    act(() => within(list).getByRole("option", { name: "F One" }).focus());
    await userEvent.keyboard("{Delete}");
    expect(onValuesChange).toHaveBeenLastCalledWith({ ...all, g: "2", f: undefined });
    expect(said()).toContain("F filter removed.");
  });

  it("removes every hidden filter at once, and focus lands back in the row", async () => {
    const onValuesChange = vi.fn();
    render(<FilterParamsBar filters={many} defaultValues={all} onValuesChange={onValuesChange} />);
    await userEvent.click(screen.getByRole("button", { name: "2 more filters" }));
    await userEvent.click(await screen.findByRole("button", { name: "Remove these 2" }));
    expect(onValuesChange).toHaveBeenLastCalledWith({ ...all, f: undefined, g: undefined });
    expect(screen.queryByRole("button", { name: /more filter/ })).toBeNull();
    await waitFor(() => expect(document.activeElement?.getAttribute("aria-label")).toBe("E One"));
  });

  it("opens the hidden filters in a drawer on a phone", async () => {
    const width = window.innerWidth;
    window.innerWidth = 390;
    try {
      render(<FilterParamsBar filters={many} defaultValues={all} />);
      await userEvent.click(screen.getByRole("button", { name: "2 more filters" }));
      const drawer = await screen.findByRole("dialog");
      expect(within(drawer).getByRole("heading", { name: "2 more filters" })).toBeTruthy();
      expect(within(drawer).getByText("Tap one to edit it.")).toBeTruthy();
      expect(within(drawer).getByRole("listbox", { name: "Hidden filters" })).toBeTruthy();
    } finally {
      window.innerWidth = width;
    }
  });
});

describe("FilterParamsBar: result counts", () => {
  it("announces the result summary politely once it settles", async () => {
    const { rerender } = render(
      <FilterParamsBar filters={filters} resultSummary="20 of 20 robots" />,
    );
    expect(said()).toEqual(["20 of 20 robots"]);
    rerender(<FilterParamsBar filters={filters} resultSummary="12 of 20 robots" />);
    expect(said()).toEqual(["20 of 20 robots"]);
    await waitFor(() => expect(said()).toEqual(["12 of 20 robots"]));
  });
});

describe("FilterParamsBar without matchMedia", () => {
  it("renders, and still removes and reflows, in a DOM that has no matchMedia", async () => {
    // jsdom without the harness's polyfill, as a consumer's test runner or a webview may be.
    const original = window.matchMedia;
    // @ts-expect-error -- removing what the type says is always there is the point.
    delete window.matchMedia;
    try {
      render(<FilterParamsBar filters={filters} defaultValues={{ site: "mty", status: "ok" }} />);
      await userEvent.click(screen.getByRole("button", { name: "Remove Site filter" }));
      expect(screen.queryByRole("button", { name: /^Site / })).toBeNull();
      expect(screen.getByRole("button", { name: "Status Healthy" })).toBeTruthy();
    } finally {
      window.matchMedia = original;
    }
  });
});

describe("FilterParamsBar and the caller's props", () => {
  it("hands the caller's ref the toolbar and keeps its own keyboard working", async () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <FilterParamsBar ref={ref} filters={filters} defaultValues={{ site: "mty", status: "ok" }} />,
    );
    expect(ref.current).toBe(toolbar());
    act(() => filterButton().focus());
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Site Monterrey DC-2");
    await userEvent.keyboard("{Delete}");
    expect(screen.queryByRole("button", { name: /^Site / })).toBeNull();
  });

  it("calls the caller's onKeyDown first, and leaves a key it prevented alone", async () => {
    const onKeyDown = vi.fn((event: React.KeyboardEvent) => {
      if (event.key === "Delete") event.preventDefault();
    });
    render(
      <FilterParamsBar
        filters={filters}
        defaultValues={{ site: "mty", status: "ok" }}
        onKeyDown={onKeyDown}
      />,
    );
    act(() => filterButton().focus());
    await userEvent.keyboard("{ArrowRight}");
    expect(onKeyDown).toHaveBeenCalled();
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Site Monterrey DC-2");
    await userEvent.keyboard("{Delete}");
    expect(screen.getByRole("button", { name: "Site Monterrey DC-2" })).toBeTruthy();
  });
});
