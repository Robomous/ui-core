/**
 * The recipes on the "Large and remote collections" sections of the Combobox and Command pages, run
 * as written there: capping with `limit`, a remote list through `filter={null}` and
 * `onInputValueChange`, a capped `shouldFilter={false}` Command, the `value` versus `keywords` rule,
 * and the accent-folding `filter`. The timings behind the thresholds are in
 * `scripts/bench-combobox-command.ts`; jsdom has no layout, so it holds the behaviour, not the cost.
 */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect, useMemo, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../../src/components/combobox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../src/components/command";

const options = () => screen.queryAllByRole("option").map((option) => option.textContent);

afterEach(() => vi.unstubAllGlobals());

describe("Combobox, large and remote", () => {
  const ITEMS = Array.from({ length: 10_000 }, (_, index) => `Item ${index + 1}`);

  it("renders at most `limit` matches of 10,000, and typing narrows them", async () => {
    const user = userEvent.setup();
    render(
      <Combobox items={ITEMS} limit={100}>
        <ComboboxInput aria-label="Item" />
        <ComboboxContent>
          <ComboboxEmpty>No matching item</ComboboxEmpty>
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
    const input = screen.getByRole("combobox", { name: "Item" });
    await user.click(input);
    expect(screen.getAllByRole("option")).toHaveLength(100);

    await user.type(input, "9876");
    expect(options()).toEqual(["Item 9876"]);
  });

  it("shows what the caller sets in `items` when `filter={null}`, driven by the typed query", async () => {
    const user = userEvent.setup();
    const asked: string[] = [];
    // The server matches on its own terms (here, "Tk" finds Tokyo), so no label contains the query.
    const fetchMock = vi.fn((url: string) => {
      const query = decodeURIComponent(url.split("q=")[1] ?? "");
      asked.push(query);
      return Promise.resolve({
        json: () => Promise.resolve(query ? ["Tokyo", "Takayama"] : []),
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    function RemoteCities() {
      const [query, setQuery] = useState("");
      const [items, setItems] = useState<string[]>([]);

      useEffect(() => {
        const controller = new AbortController();
        fetch(`/api/cities?q=${encodeURIComponent(query)}`, { signal: controller.signal })
          .then((response) => response.json())
          .then(setItems, () => {});
        return () => controller.abort();
      }, [query]);

      return (
        <Combobox items={items} filter={null} onInputValueChange={setQuery}>
          <ComboboxInput aria-label="City" />
          <ComboboxContent>
            <ComboboxEmpty>No matching city</ComboboxEmpty>
            <ComboboxList>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      );
    }

    render(<RemoteCities />);
    await user.type(screen.getByRole("combobox", { name: "City" }), "Tk");
    // Neither label contains "Tk": with `filter={null}` the component does not filter them out.
    await waitFor(() => expect(options()).toEqual(["Tokyo", "Takayama"]));
    expect(asked.at(-1)).toBe("Tk");
  });
});

describe("Command, large collections and cmdk's value", () => {
  it("renders only the capped matches when `shouldFilter={false}` and the caller filters", async () => {
    const user = userEvent.setup();
    const ITEMS = Array.from({ length: 10_000 }, (_, index) => `Item ${index + 1}`);

    function Capped() {
      const [search, setSearch] = useState("");
      const matches = useMemo(
        () => ITEMS.filter((item) => item.toLowerCase().includes(search.trim().toLowerCase())),
        [search],
      );
      return (
        <Command shouldFilter={false}>
          <CommandInput value={search} onValueChange={setSearch} aria-label="Search" />
          <CommandList>
            <CommandEmpty>Nothing matches.</CommandEmpty>
            <CommandGroup>
              {matches.slice(0, 100).map((item) => (
                <CommandItem key={item} value={item}>
                  {item}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      );
    }

    render(<Capped />);
    expect(screen.getAllByRole("option")).toHaveLength(100);
    const input = screen.getByRole("combobox");
    await user.type(input, "item 9876");
    expect(options()).toEqual(["Item 9876"]);
    await user.clear(input);
    await user.type(input, "zzz");
    expect(await screen.findByText("Nothing matches.")).toBeTruthy();
  });

  it("matches `value` and `keywords`, not the text shown", async () => {
    const user = userEvent.setup();
    render(
      <Command>
        <CommandInput aria-label="Search" />
        <CommandList>
          <CommandItem value="rb-04">Nova</CommandItem>
          <CommandItem value="rb-07" keywords={["Atlas"]}>
            Atlas
          </CommandItem>
        </CommandList>
      </Command>,
    );
    const input = screen.getByRole("combobox");
    await user.type(input, "nova");
    expect(options()).toEqual([]);
    await user.clear(input);
    await user.type(input, "atlas");
    expect(options()).toEqual(["Atlas"]);
  });

  // The function on the Command page, word for word.
  const fold = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  function foldedFilter(value: string, search: string, keywords?: string[]) {
    const haystack = fold([value, ...(keywords ?? [])].join(" "));
    return haystack.includes(fold(search.trim())) ? 1 : 0;
  }

  it("finds 'Café' from 'cafe', and 'cafe' from 'CAFÉ', with the folding `filter`", async () => {
    const user = userEvent.setup();
    render(
      <Command filter={foldedFilter}>
        <CommandInput aria-label="Search" />
        <CommandList>
          <CommandEmpty>Nothing matches.</CommandEmpty>
          <CommandItem value="Café">Café</CommandItem>
          <CommandItem value="Cache">Cache</CommandItem>
          <CommandItem value="rb-04" keywords={["Jalapeño"]}>
            Pepper
          </CommandItem>
        </CommandList>
      </Command>,
    );
    const input = screen.getByRole("combobox");
    await user.type(input, "cafe");
    expect(options()).toEqual(["Café"]);
    await user.clear(input);
    await user.type(input, "CAFÉ");
    expect(options()).toEqual(["Café"]);
    await user.clear(input);
    await user.type(input, "jalapeno");
    expect(options()).toEqual(["Pepper"]);
    await user.clear(input);
    await user.type(input, "zzz");
    expect(await screen.findByText("Nothing matches.")).toBeTruthy();
  });
});
