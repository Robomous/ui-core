/**
 * `ComboboxVirtualList` (#88, experimental): a Combobox list that renders only the options in
 * view. jsdom lays nothing out, so every test gives the list a height and a `scrollTo` of its own
 * (`layOut`); whether a real browser scrolls the highlight into view is
 * `tests/browser/combobox-virtual-list.spec.ts`.
 */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxVirtualList,
} from "../../src/components/combobox";

type City = { value: string; label: string };

const CITIES: City[] = Array.from({ length: 10_000 }, (_, i) => ({
  value: `city-${i + 1}`,
  label: `City ${i + 1}`,
}));

/** A list 280px tall that scrolls when asked, in place of the layout jsdom does not do. */
function layOut() {
  const height = vi
    .spyOn(HTMLElement.prototype, "clientHeight", "get")
    .mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "combobox-virtual-list" ? 280 : 0;
    });
  const scrollTo = vi.fn(function (this: HTMLElement, options?: ScrollToOptions | number) {
    if (typeof options === "object" && options.top !== undefined) this.scrollTop = options.top;
    this.dispatchEvent(new Event("scroll"));
  });
  Element.prototype.scrollTo = scrollTo as unknown as Element["scrollTo"];
  return () => {
    height.mockRestore();
    delete (Element.prototype as Partial<Element>).scrollTo;
  };
}

function Cities({
  onValueChange,
  items = CITIES,
}: {
  onValueChange?: (value: City | null) => void;
  items?: City[];
}) {
  return (
    <Combobox items={items} virtualized onValueChange={onValueChange}>
      <ComboboxInput placeholder="Search" aria-label="City" />
      <ComboboxContent>
        <ComboboxEmpty>No matching city</ComboboxEmpty>
        <ComboboxVirtualList>
          {(item: City) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxVirtualList>
      </ComboboxContent>
    </Combobox>
  );
}

let restore: () => void;
beforeEach(() => {
  restore = layOut();
});
afterEach(() => restore());

describe("ComboboxVirtualList", () => {
  it("renders a window of the 10,000 options, each saying where it sits in the whole", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    await user.click(screen.getByRole("combobox", { name: "City" }));
    const list = await screen.findByRole("listbox");
    const options = within(list).getAllByRole("option");
    expect(options.length).toBeGreaterThan(0);
    expect(options.length).toBeLessThan(50);
    expect(options[0]).toHaveProperty("textContent", "City 1");
    expect(options[0]!.getAttribute("aria-setsize")).toBe("10000");
    expect(options[0]!.getAttribute("aria-posinset")).toBe("1");
    expect(options[3]!.getAttribute("aria-posinset")).toBe("4");
  });

  it("names the list after its field, as ComboboxList does", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    await user.click(screen.getByRole("combobox", { name: "City" }));
    expect(await screen.findByRole("listbox", { name: "City" })).toBeTruthy();
  });

  it("filters the whole collection, and counts and numbers the matches", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    await user.type(screen.getByRole("combobox", { name: "City" }), "city 999");
    const list = await screen.findByRole("listbox");
    // "City 999" and "City 9990" to "City 9999".
    const first = await within(list).findByRole("option", { name: "City 999" });
    expect(first.getAttribute("aria-setsize")).toBe("11");
    expect(first.getAttribute("aria-posinset")).toBe("1");
    expect(
      within(list).getByRole("option", { name: "City 9995" }).getAttribute("aria-posinset"),
    ).toBe("7");
  });

  it("shows the empty state, and no option, when nothing matches", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    await user.type(screen.getByRole("combobox", { name: "City" }), "atlantis");
    expect(await screen.findByText("No matching city")).toBeTruthy();
    expect(screen.queryAllByRole("option")).toEqual([]);
  });

  it("moves the highlight with the arrow keys, through aria-activedescendant, and Enter chooses it", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Cities onValueChange={onValueChange} />);
    const input = screen.getByRole("combobox", { name: "City" });
    await user.click(input);
    await screen.findByRole("listbox");
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    const active = document.getElementById(input.getAttribute("aria-activedescendant")!);
    expect(active?.textContent).toBe("City 3");
    expect(active?.getAttribute("role")).toBe("option");
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(CITIES[2], expect.anything());
    expect((input as HTMLInputElement).value).toBe("City 3");
  });

  it("shows a controlled value as selected, and hands a new one to onValueChange", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Combobox items={CITIES} virtualized value={CITIES[2]} onValueChange={onValueChange}>
        <ComboboxInput aria-label="City" />
        <ComboboxContent>
          <ComboboxVirtualList>
            {(item: City) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxVirtualList>
        </ComboboxContent>
      </Combobox>,
    );
    const input = screen.getByRole("combobox", { name: "City" });
    expect((input as HTMLInputElement).value).toBe("City 3");
    await user.click(screen.getByRole("button", { name: "Show options" }));
    const list = await screen.findByRole("listbox");
    expect(within(list).getByRole("option", { name: "City 3" }).getAttribute("aria-selected")).toBe(
      "true",
    );
    await user.click(within(list).getByRole("option", { name: "City 5" }));
    expect(onValueChange).toHaveBeenLastCalledWith(CITIES[4], expect.anything());
    // Controlled: the value stays until the caller changes it.
    expect((input as HTMLInputElement).value).toBe("City 3");
  });

  it("chooses an option with a click", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Cities onValueChange={onValueChange} />);
    await user.click(screen.getByRole("combobox", { name: "City" }));
    await user.click(await screen.findByRole("option", { name: "City 2" }));
    expect(onValueChange).toHaveBeenLastCalledWith(CITIES[1], expect.anything());
  });

  it("reaches the last of 10,000 by keyboard, and scrolls it in and renders it", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    const input = screen.getByRole("combobox", { name: "City" });
    await user.click(input);
    const list = await screen.findByRole("listbox");
    expect(within(list).queryByRole("option", { name: "City 10000" })).toBeNull();
    // ArrowUp from the field, with nothing highlighted, goes to the last match.
    await user.keyboard("{ArrowUp}");
    const last = await within(list).findByRole("option", { name: "City 10000" });
    expect(input.getAttribute("aria-activedescendant")).toBe(last.id);
    expect(last.getAttribute("aria-posinset")).toBe("10000");
    expect(list.scrollTop).toBeGreaterThan(0);
    expect(within(list).queryByRole("option", { name: "City 1" })).toBeNull();
    await user.keyboard("{ArrowUp}");
    const previous = within(list).getByRole("option", { name: "City 9999" });
    expect(input.getAttribute("aria-activedescendant")).toBe(previous.id);
  });

  it("keeps the highlighted option in the DOM when the list scrolls away from it", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    const input = screen.getByRole("combobox", { name: "City" });
    await user.click(input);
    const list = await screen.findByRole("listbox");
    await user.keyboard("{ArrowDown}{ArrowDown}");
    const active = input.getAttribute("aria-activedescendant")!;
    act(() => {
      list.scrollTop = 140_000;
      fireEvent.scroll(list);
    });
    expect(within(list).getByRole("option", { name: "City 5001" })).toBeTruthy();
    expect(document.getElementById(active)?.textContent).toBe("City 2");
  });

  it("scrolls back to the top when the matches change", async () => {
    const user = userEvent.setup();
    render(<Cities />);
    const input = screen.getByRole("combobox", { name: "City" });
    await user.click(input);
    const list = await screen.findByRole("listbox");
    act(() => {
      list.scrollTop = 28_000;
      fireEvent.scroll(list);
    });
    await user.type(input, "1");
    expect(list.scrollTop).toBe(0);
    expect(within(list).getAllByRole("option")[0]).toHaveProperty("textContent", "City 1");
  });

  it("leaves an item outside a virtual list as it was: no index, size or position", async () => {
    const user = userEvent.setup();
    render(
      <Combobox items={["apple", "banana"]}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    await user.click(screen.getByRole("combobox", { name: "Fruit" }));
    const option = await screen.findByRole("option", { name: "banana" });
    expect(option.hasAttribute("aria-setsize")).toBe(false);
    expect(option.hasAttribute("aria-posinset")).toBe(false);
    expect(option.closest("[data-slot=combobox-virtual-row]")).toBeNull();
  });

  it("merges the caller's ref, className and props onto the list", async () => {
    const user = userEvent.setup();
    const ref = { current: null as HTMLDivElement | null };
    render(
      <Combobox items={CITIES} virtualized>
        <ComboboxInput aria-label="City" />
        <ComboboxContent>
          <ComboboxVirtualList ref={ref} className="h-40" aria-label="All cities">
            {(item: City) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxVirtualList>
        </ComboboxContent>
      </Combobox>,
    );
    await user.click(screen.getByRole("combobox", { name: "City" }));
    const list = await screen.findByRole("listbox", { name: "All cities" });
    expect(ref.current).toBe(list);
    expect(list.classList.contains("h-40")).toBe(true);
    expect(list.classList.contains("overflow-y-auto")).toBe(true);
    expect(list.dataset.slot).toBe("combobox-virtual-list");
  });
});
