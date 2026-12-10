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

describe("FilterParamsBar in the URL", () => {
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

  it("picking an option writes it to the address and keeps unrelated state", async () => {
    window.history.replaceState({ k: 1 }, "", "/runs?page=2#top");
    render(<Bar />);
    await userEvent.click(screen.getByRole("button", { name: "Add filter" }));
    await userEvent.click(await screen.findByRole("option", { name: "Monterrey DC-2" }));
    expect(window.location.search).toBe("?page=2&site=mty");
    expect(window.location.hash).toBe("#top");
    expect(window.history.state).toEqual({ k: 1 });
  });
});

describe("FilterParamsBar interaction", () => {
  const filters: FilterDefinition[] = [
    {
      id: "site",
      label: "Site",
      options: [
        { value: "mty", label: "Monterrey DC-2" },
        { value: "gdl", label: "Guadalajara Hub" },
      ],
    },
    {
      id: "status",
      label: "Status",
      options: [
        { value: "error", label: "Error" },
        { value: "ok", label: "Healthy" },
      ],
      suggestion: "error",
    },
    {
      id: "team",
      label: "Team",
      options: [{ value: "acme", label: "Acme" }],
      readonly: true,
      note: "Set by the workspace.",
    },
  ];
  const [site, , team] = filters as [FilterDefinition, FilterDefinition, FilterDefinition];

  const addFilter = () => screen.getByRole("button", { name: "Add filter" });

  it("opens with focus in the search, named for the active filter", async () => {
    render(<FilterParamsBar filters={filters} />);
    await userEvent.click(addFilter());
    const search = await screen.findByRole("combobox", { name: "Search Site options" });
    expect(document.activeElement).toBe(search);
    expect(screen.getByRole("listbox", { name: "Site options" })).toBeTruthy();
  });

  it("opens a dialog named after the button that opened it", async () => {
    render(<FilterParamsBar filters={filters} />);
    await userEvent.click(addFilter());
    expect(await screen.findByRole("dialog", { name: "Add filter" })).toBeTruthy();
  });

  it("types into the search rather than changing the filter picker", async () => {
    render(<FilterParamsBar filters={filters} />);
    await userEvent.click(addFilter());
    await screen.findByRole("combobox", { name: "Search Site options" });
    await userEvent.keyboard("Guad");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Guadalajara Hub",
    ]);
    expect(screen.getByRole("combobox", { name: "Filter by" }).textContent).toBe("Site");
  });

  it("closes on Escape from the search, changes nothing and returns focus to Add filter", async () => {
    const onValuesChange = vi.fn();
    render(<FilterParamsBar filters={filters} onValuesChange={onValuesChange} />);
    await userEvent.click(addFilter());
    await screen.findByRole("combobox", { name: "Search Site options" });
    await userEvent.keyboard("Guad{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(document.activeElement).toBe(addFilter());
    expect(onValuesChange).not.toHaveBeenCalled();
    await userEvent.click(addFilter());
    await screen.findByRole("listbox");
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("returns focus to Add filter after an option is chosen from the keyboard", async () => {
    render(<FilterParamsBar filters={filters} />);
    await userEvent.click(addFilter());
    await screen.findByRole("combobox", { name: "Search Site options" });
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(document.activeElement).toBe(addFilter());
    expect(screen.getByText("Guadalajara Hub")).toBeTruthy();
  });

  it("moves to the search after another filter is chosen in the picker", async () => {
    render(<FilterParamsBar filters={filters} />);
    await userEvent.click(addFilter());
    await userEvent.click(await screen.findByRole("combobox", { name: "Filter by" }));
    await userEvent.click(await screen.findByRole("option", { name: "Status" }));
    const search = await screen.findByRole("combobox", { name: "Search Status options" });
    await waitFor(() => expect(document.activeElement).toBe(search));
    expect(screen.getByRole("listbox", { name: "Status options" })).toBeTruthy();
  });

  it("does not apply an option when Enter chooses a filter in the picker", async () => {
    const onValuesChange = vi.fn();
    render(<FilterParamsBar filters={filters} onValuesChange={onValuesChange} />);
    await userEvent.click(addFilter());
    await userEvent.click(await screen.findByRole("combobox", { name: "Filter by" }));
    const status = await screen.findByRole("option", { name: "Status" });
    act(() => status.focus());
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("combobox", { name: "Search Status options" });
    expect(onValuesChange).not.toHaveBeenCalled();
    expect(screen.getByRole("listbox", { name: "Status options" })).toBeTruthy();
  });

  it("closes only the picker on Escape, leaving the popover and its search open", async () => {
    render(<FilterParamsBar filters={filters} />);
    await userEvent.click(addFilter());
    await userEvent.click(await screen.findByRole("combobox", { name: "Filter by" }));
    await screen.findByRole("option", { name: "Status" });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("option", { name: "Status" })).toBeNull());
    expect(screen.getByRole("listbox", { name: "Site options" })).toBeTruthy();
  });

  it("says which option is applied, and announces what a pick or a removal did", async () => {
    render(<FilterParamsBar filters={filters} defaultValues={{ site: "gdl" }} />);
    await userEvent.click(addFilter());
    const listbox = await screen.findByRole("listbox", { name: "Site options" });
    const applied = within(listbox).getByRole("option", { name: "Guadalajara Hub" });
    const other = within(listbox).getByRole("option", { name: "Monterrey DC-2" });
    expect(applied.getAttribute("aria-checked")).toBe("true");
    expect(other.getAttribute("aria-checked")).toBe("false");
    await userEvent.click(other);
    expect(screen.getByText("Site filter set to Monterrey DC-2.").getAttribute("role")).toBe(
      "status",
    );
    await userEvent.click(screen.getByRole("button", { name: "Remove Site filter" }));
    expect(screen.getByText("Site filter removed.")).toBeTruthy();
  });

  it("keeps focus in the bar when the pressed pill button goes away", async () => {
    render(<FilterParamsBar filters={filters} defaultValues={{ site: "mty" }} />);
    screen.getByRole("button", { name: "Remove Site filter" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(screen.queryByText("Monterrey DC-2")).toBeNull();
    expect(document.activeElement).toBe(addFilter());

    screen.getByRole("button", { name: "Apply Status Error" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Remove Status filter" })).toBeTruthy();
    expect(document.activeElement).toBe(addFilter());
  });

  it("leaves focus alone when the values change from outside", () => {
    const { rerender } = render(<FilterParamsBar filters={filters} values={{ site: "mty" }} />);
    addFilter().focus();
    rerender(<FilterParamsBar filters={filters} values={{}} />);
    expect(document.activeElement).toBe(addFilter());
    expect(screen.queryByRole("status")?.textContent).toBe("");
  });

  it("announces that nothing matches, and recovers when the search is cleared", async () => {
    render(<FilterParamsBar filters={filters} />);
    await userEvent.click(addFilter());
    const search = await screen.findByRole("combobox", { name: "Search Site options" });
    const status = () =>
      screen
        .getAllByRole("status")
        .map((node) => node.textContent)
        .filter(Boolean);
    expect(status()).toEqual(["2 options"]);
    await userEvent.keyboard("zzz");
    expect(status()).toEqual(["No matches."]);
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    await userEvent.clear(search);
    expect(status()).toEqual(["2 options"]);
  });

  it("opens a readonly pill's note on keyboard focus and describes the button with it", async () => {
    render(<FilterParamsBar filters={filters} defaultValues={{ team: "acme" }} />);
    const info = screen.getByRole("button", { name: "Why Team is fixed" });
    act(() => info.focus());
    await waitFor(() => expect(screen.getAllByText("Set by the workspace.")).toHaveLength(2));
    const described = info.getAttribute("aria-describedby");
    expect(document.getElementById(described ?? "")?.textContent).toBe("Set by the workspace.");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getAllByText("Set by the workspace.")).toHaveLength(1));
    expect(document.activeElement).toBe(info);
  });

  it("gives a readonly pill without a note no button at all", () => {
    render(
      <FilterParamsBar
        filters={[{ ...team, note: undefined }, site]}
        defaultValues={{ team: "acme" }}
      />,
    );
    expect(screen.queryByRole("button", { name: /Team/ })).toBeNull();
    expect(screen.getByText("Acme")).toBeTruthy();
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

  it("shows no Add filter button when every filter is readonly", () => {
    render(<FilterParamsBar filters={[team]} defaultValues={{ team: "acme" }} />);
    expect(screen.queryByRole("button", { name: "Add filter" })).toBeNull();
  });
});
