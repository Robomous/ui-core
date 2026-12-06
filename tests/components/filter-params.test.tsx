import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
