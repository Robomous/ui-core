/**
 * What a screen reader is told about the results of a search (#85): Command's status region says how
 * many items match, that none do, or that results are loading; ComboboxStatus is the live region the
 * caller writes the same for an asynchronous Combobox. Each test reads the region's text, which is
 * what a screen reader would speak, and waits for the text to settle rather than for a fixed time.
 */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type JSX } from "react";
import { describe, expect, it } from "vitest";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxStatus,
} from "../../src/components/combobox";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
} from "../../src/components/command";

// The region waits for the text to hold still before it changes, so a read waits a little longer.
const SETTLE = { timeout: 3000 };

const commandStatus = () => document.querySelector<HTMLElement>("[data-slot=command-status]");
const comboboxStatus = () => document.querySelector<HTMLElement>("[data-slot=combobox-status]");

const FRUIT = ["apple", "apricot", "banana", "cherry"];

function palette(props: Record<string, unknown> = {}): JSX.Element {
  return (
    <Command {...props}>
      <CommandInput aria-label="Search" />
      <CommandList>
        <CommandEmpty>Nothing matches.</CommandEmpty>
        {FRUIT.map((item) => (
          <CommandItem key={item} value={item}>
            {item}
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  );
}

describe("Command status region", () => {
  it("is a polite, atomic live region that is always mounted and silent at rest", () => {
    render(palette());
    const status = commandStatus();
    expect(status?.getAttribute("role")).toBe("status");
    expect(status?.getAttribute("aria-live")).toBe("polite");
    expect(status?.getAttribute("aria-atomic")).toBe("true");
    expect(status?.textContent).toBe("");
  });

  it("says how many items match after the reader types", async () => {
    const user = userEvent.setup();
    render(palette());
    await user.type(screen.getByRole("combobox"), "ap");
    await waitFor(() => expect(commandStatus()?.textContent).toBe("2 results"), SETTLE);
    await user.type(screen.getByRole("combobox"), "r");
    await waitFor(() => expect(commandStatus()?.textContent).toBe("1 result"), SETTLE);
  });

  it("says when nothing matches", async () => {
    const user = userEvent.setup();
    render(palette());
    await user.type(screen.getByRole("combobox"), "zzz");
    await waitFor(() => expect(commandStatus()?.textContent).toBe("No results"), SETTLE);
  });

  it("does not announce every keystroke: nothing is spoken while the reader is still typing", async () => {
    const user = userEvent.setup();
    render(palette());
    const field = screen.getByRole("combobox");
    const spoken: string[] = [];
    const observer = new MutationObserver(() => spoken.push(commandStatus()?.textContent ?? ""));
    observer.observe(commandStatus()!, { childList: true, characterData: true, subtree: true });
    await user.type(field, "apricot");
    await waitFor(() => expect(commandStatus()?.textContent).toBe("1 result"), SETTLE);
    observer.disconnect();
    // Seven keystrokes changed the count three times; the region changed once.
    expect(spoken.filter(Boolean)).toEqual(["1 result"]);
  });

  it("speaks the count again after the query is cleared", async () => {
    const user = userEvent.setup();
    render(palette());
    const field = screen.getByRole("combobox");
    await user.type(field, "zzz");
    await waitFor(() => expect(commandStatus()?.textContent).toBe("No results"), SETTLE);
    await user.clear(field);
    await waitFor(() => expect(commandStatus()?.textContent).toBe("4 results"), SETTLE);
  });

  it("takes its wording from resultsLabel, for another language", async () => {
    const user = userEvent.setup();
    render(palette({ resultsLabel: (count: number) => `${count} resultados` }));
    await user.type(screen.getByRole("combobox"), "zzz");
    await waitFor(() => expect(commandStatus()?.textContent).toBe("0 resultados"), SETTLE);
  });

  it("is not part of what the list owns: the listbox still holds only options", async () => {
    const user = userEvent.setup();
    render(palette());
    await user.type(screen.getByRole("combobox"), "ban");
    await waitFor(() => expect(commandStatus()?.textContent).toBe("1 result"), SETTLE);
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("listbox").contains(commandStatus())).toBe(false);
  });

  describe("loading", () => {
    function Remote({ loadingLabel }: { loadingLabel?: string }): JSX.Element {
      const [loading, setLoading] = useState(false);
      const [items, setItems] = useState<string[]>([]);
      return (
        <Command shouldFilter={false} loadingLabel={loadingLabel}>
          <CommandInput
            aria-label="Remote"
            onValueChange={(value) => {
              setLoading(true);
              setTimeout(() => {
                setItems(value === "none" ? [] : [`${value}-1`, `${value}-2`, `${value}-3`]);
                setLoading(false);
              }, 900);
            }}
          />
          <CommandList>
            {loading && <CommandLoading label="Searching">Searching…</CommandLoading>}
            {!loading && items.length === 0 && <CommandEmpty>Nothing found.</CommandEmpty>}
            {items.map((item) => (
              <CommandItem key={item} value={item}>
                {item}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      );
    }

    it("says results are loading while a CommandLoading is mounted, then the count", async () => {
      const user = userEvent.setup();
      render(<Remote />);
      await user.type(screen.getByRole("combobox"), "ab");
      expect(screen.getByRole("progressbar", { name: "Searching" })).toBeTruthy();
      await waitFor(() => expect(commandStatus()?.textContent).toBe("Loading results"), SETTLE);
      await waitFor(() => expect(commandStatus()?.textContent).toBe("3 results"), SETTLE);
      expect(screen.queryByRole("progressbar")).toBeNull();
    });

    it("says there are no results when the search comes back empty", async () => {
      const user = userEvent.setup();
      render(<Remote />);
      await user.type(screen.getByRole("combobox"), "none");
      await waitFor(() => expect(commandStatus()?.textContent).toBe("Loading results"), SETTLE);
      await waitFor(() => expect(commandStatus()?.textContent).toBe("No results"), SETTLE);
    });

    it("keeps no name on a list that starts empty, and gives it back with the first item", async () => {
      const user = userEvent.setup();
      render(<Remote />);
      const list = () => document.querySelector("[data-slot=command-list]");
      // A name needs a role to hang on: an empty list has neither.
      expect(list()?.hasAttribute("role")).toBe(false);
      expect(list()?.hasAttribute("aria-label")).toBe(false);
      await user.type(screen.getByRole("combobox"), "ab");
      expect(await screen.findByRole("listbox", { name: "Suggestions" }, SETTLE)).toBeTruthy();
    });

    it("takes its wording from loadingLabel", async () => {
      const user = userEvent.setup();
      render(<Remote loadingLabel="Cargando" />);
      await user.type(screen.getByRole("combobox"), "a");
      await waitFor(() => expect(commandStatus()?.textContent).toBe("Cargando"), SETTLE);
    });
  });
});

describe("ComboboxStatus", () => {
  function Remote({ className }: { className?: string }): JSX.Element {
    const [items, setItems] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const message = loading
      ? "Searching"
      : !searched
        ? ""
        : items.length === 0
          ? "No results"
          : `${items.length} ${items.length === 1 ? "result" : "results"}`;
    return (
      <Combobox
        items={items}
        filter={null}
        onInputValueChange={(value) => {
          setLoading(true);
          setSearched(true);
          setTimeout(() => {
            setItems(FRUIT.filter((item) => item.includes(value)));
            setLoading(false);
          }, 300);
        }}
      >
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxStatus className={className}>{message}</ComboboxStatus>
          <ComboboxEmpty>Nothing found</ComboboxEmpty>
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

  it("is a polite, atomic status region", async () => {
    const user = userEvent.setup();
    render(<Remote />);
    await user.click(screen.getByRole("combobox", { name: "Fruit" }));
    await waitFor(() => expect(comboboxStatus()).not.toBeNull());
    const status = comboboxStatus();
    expect(status?.getAttribute("role")).toBe("status");
    expect(status?.getAttribute("aria-live")).toBe("polite");
    expect(status?.getAttribute("aria-atomic")).toBe("true");
  });

  it("carries the text the caller writes: loading, then the count", async () => {
    const user = userEvent.setup();
    render(<Remote />);
    await user.type(screen.getByRole("combobox", { name: "Fruit" }), "ap");
    await waitFor(() => expect(comboboxStatus()?.textContent).toBe("Searching"));
    await waitFor(() => expect(comboboxStatus()?.textContent).toBe("2 results"), SETTLE);
    await user.type(screen.getByRole("combobox", { name: "Fruit" }), "r");
    await waitFor(() => expect(comboboxStatus()?.textContent).toBe("1 result"), SETTLE);
  });

  it("says when nothing matches", async () => {
    const user = userEvent.setup();
    render(<Remote />);
    await user.type(screen.getByRole("combobox", { name: "Fruit" }), "zzz");
    await waitFor(() => expect(comboboxStatus()?.textContent).toBe("No results"), SETTLE);
  });

  it("merges the caller's className last, so sr-only can hide it", async () => {
    const user = userEvent.setup();
    render(<Remote className="sr-only" />);
    await user.click(screen.getByRole("combobox", { name: "Fruit" }));
    await waitFor(() => expect(comboboxStatus()).not.toBeNull());
    expect(comboboxStatus()?.className).toContain("sr-only");
  });
});
