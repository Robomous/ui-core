/**
 * The capabilities Combobox (Base UI) and Command (cmdk) have today, one test per
 * claim in the capability matrix of ADR 0001, *Combobox and Command evaluation*
 * (#38). A claim that is a gap is held too: the tests that say a part is missing,
 * or that something is not announced, fail the day a wrapper or a primitive
 * closes it, so the matrix has to change with them.
 *
 * What each assertion looks at is what a screen would lose: roles, names, focus,
 * `aria-*` and the outcome of a key or a click. Layout, scrolling and timing need
 * a browser and live in `scripts/bench-combobox-command.ts`.
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type JSX } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxValue,
} from "../../src/components/combobox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "../../src/components/command";
import * as api from "../../src/index";

const FRUIT = ["apple", "banana", "cherry", "Café"];

function fruit(props: Record<string, unknown> = {}): JSX.Element {
  return (
    <Combobox items={FRUIT} {...props}>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxEmpty>No match</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item} disabled={item === "banana"}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

const options = () => screen.queryAllByRole("option").map((option) => option.textContent);
const active = (input: HTMLElement) =>
  document.getElementById(input.getAttribute("aria-activedescendant") ?? "")?.textContent;

describe("Combobox", () => {
  it("selects one value, reports it, and shows its label in the field", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(fruit({ onValueChange }));
    const input = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(input);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("apple", expect.anything());
    expect((input as HTMLInputElement).value).toBe("apple");
  });

  it("selects several values as chips, and Backspace in the empty field removes the last", async () => {
    const user = userEvent.setup();
    render(
      <Combobox items={FRUIT} multiple defaultValue={["apple", "cherry"]}>
        <ComboboxChips>
          <ComboboxValue>
            {(values: string[]) =>
              values.map((value) => <ComboboxChip key={value}>{value}</ComboboxChip>)
            }
          </ComboboxValue>
          <ComboboxChipsInput aria-label="Fruits" />
        </ComboboxChips>
      </Combobox>,
    );
    const removers = () =>
      screen.getAllByRole("button", { name: /^Remove / }).map((b) => b.getAttribute("aria-label"));
    expect(removers()).toEqual(["Remove apple", "Remove cherry"]);
    await user.click(screen.getByRole("combobox", { name: "Fruits" }));
    await user.keyboard("{Backspace}");
    expect(removers()).toEqual(["Remove apple"]);
  });

  it("filters ignoring case and accents, so 'CAFE' finds 'Café'", async () => {
    const user = userEvent.setup();
    render(fruit());
    await user.type(screen.getByRole("combobox", { name: "Fruit" }), "CAFE");
    expect(options()).toEqual(["Café"]);
  });

  it("takes the filter from the caller, and a server's own results with filter={null}", async () => {
    const user = userEvent.setup();
    const custom = render(
      fruit({ filter: (item: string, query: string) => item.startsWith(query) }),
    );
    await user.type(screen.getByRole("combobox", { name: "Fruit" }), "an");
    expect(options()).toEqual([]);
    custom.unmount();

    function Remote() {
      const [items, setItems] = useState<string[]>([]);
      return (
        <Combobox
          items={items}
          filter={null}
          onInputValueChange={(value) => {
            setTimeout(() => setItems(value ? [`${value}-1`, `${value}-2`] : []), 10);
          }}
        >
          <ComboboxInput aria-label="Remote" />
          <ComboboxContent>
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
    render(<Remote />);
    await user.type(screen.getByRole("combobox", { name: "Remote" }), "x");
    await waitFor(() => expect(options()).toEqual(["x-1", "x-2"]));
  });

  it("keeps focus in the field and points aria-activedescendant at the highlighted option", async () => {
    const user = userEvent.setup();
    render(fruit());
    const input = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(input);
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(document.activeElement).toBe(input);
    expect(active(input)).toBe("banana");
  });

  it("highlights a disabled option with the arrow keys, but selects it neither by Enter nor by click", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(fruit({ onValueChange }));
    const input = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(input);
    // UI SDK's Combobox and cmdk skip a disabled item; Base UI lands on it.
    await user.keyboard("{ArrowDown}{ArrowDown}");
    const banana = screen.getByRole("option", { name: "banana" });
    expect(active(input)).toBe("banana");
    expect(banana.getAttribute("aria-disabled")).toBe("true");
    await user.keyboard("{Enter}");
    await user.click(banana);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("says when nothing matches, in a polite live region", async () => {
    const user = userEvent.setup();
    render(fruit());
    await user.type(screen.getByRole("combobox", { name: "Fruit" }), "zzz");
    const empty = await screen.findByText("No match");
    expect(empty.getAttribute("aria-live")).toBe("polite");
  });

  it("groups options under a label the group is named by", async () => {
    const user = userEvent.setup();
    render(
      <Combobox
        items={[
          { value: "Fruit", items: ["apple", "banana"] },
          { value: "Veg", items: ["carrot"] },
        ]}
      >
        <ComboboxInput aria-label="Food" />
        <ComboboxContent>
          <ComboboxList>
            {(group: { value: string; items: string[] }) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxLabel>{group.value}</ComboboxLabel>
                {group.items.map((item) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    );
    await user.click(screen.getByRole("combobox", { name: "Food" }));
    const group = await screen.findByRole("group", { name: "Fruit" });
    expect(within(group).getAllByRole("option")).toHaveLength(2);
  });

  it("submits the selected value with a form", () => {
    render(<form aria-label="f">{fruit({ name: "fruit", defaultValue: "cherry" })}</form>);
    const form = screen.getByRole("form") as HTMLFormElement;
    expect(new FormData(form).get("fruit")).toBe("cherry");
  });

  it("renders at most `limit` options, which is the cheap answer to a very long list", async () => {
    const user = userEvent.setup();
    const many = Array.from({ length: 500 }, (_, i) => `Item ${i}`);
    render(
      <Combobox items={many} limit={25}>
        <ComboboxInput aria-label="Many" />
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
    await user.click(screen.getByRole("combobox", { name: "Many" }));
    expect(screen.getAllByRole("option")).toHaveLength(25);
  });

  it("announces nothing by itself: the one live region is the empty message, and ComboboxStatus is the caller's", async () => {
    const user = userEvent.setup();
    render(fruit());
    await user.type(screen.getByRole("combobox", { name: "Fruit" }), "a");
    await screen.findAllByRole("option");
    // UI SDK's Combobox says "3 results" by itself. Here the caller renders a ComboboxStatus
    // and writes the text (tests/components/result-announcements.test.tsx).
    expect(Object.keys(api)).toContain("ComboboxStatus");
    const live = [...document.querySelectorAll("[aria-live]")];
    expect(live.map((region) => region.getAttribute("data-slot"))).toEqual(["combobox-empty"]);
    expect(live[0]?.textContent).toBe("");
  });

  it("names the popup list after the field: aria-label", async () => {
    const user = userEvent.setup();
    render(fruit());
    await user.click(screen.getByRole("combobox", { name: "Fruit" }));
    expect(await screen.findByRole("listbox", { name: "Fruit" })).toBeTruthy();
  });

  it("names the popup list after the field: a label element", async () => {
    const user = userEvent.setup();
    render(
      <>
        <label htmlFor="fruit-field">Favourite fruit</label>
        <Combobox items={FRUIT}>
          <ComboboxInput id="fruit-field" />
          <ComboboxContent>
            <ComboboxList>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </>,
    );
    await user.click(screen.getByRole("combobox", { name: "Favourite fruit" }));
    expect(await screen.findByRole("listbox", { name: "Favourite fruit" })).toBeTruthy();
  });

  it("names the popup list after the field: aria-labelledby", async () => {
    const user = userEvent.setup();
    render(
      <>
        <span id="fruit-heading">Pick a fruit</span>
        <Combobox items={FRUIT}>
          <ComboboxInput aria-labelledby="fruit-heading" />
          <ComboboxContent>
            <ComboboxList>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </>,
    );
    await user.click(screen.getByRole("combobox", { name: "Pick a fruit" }));
    expect(await screen.findByRole("listbox", { name: "Pick a fruit" })).toBeTruthy();
  });

  it("names the list of a multiple Combobox with chips after its input", async () => {
    const user = userEvent.setup();
    render(
      <Combobox items={FRUIT} multiple>
        <ComboboxChips>
          <ComboboxValue />
          <ComboboxChipsInput aria-label="Fruits" />
        </ComboboxChips>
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
    await user.click(screen.getByRole("combobox", { name: "Fruits" }));
    expect(await screen.findByRole("listbox", { name: "Fruits" })).toBeTruthy();
  });

  it("keeps a name the call site gives the list over the field's", async () => {
    const user = userEvent.setup();
    render(
      <Combobox items={FRUIT}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxList aria-label="Suggestions">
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
    expect(await screen.findByRole("listbox", { name: "Suggestions" })).toBeTruthy();
  });
});

function palette(onSelect: (value: string) => void = () => undefined): JSX.Element {
  return (
    <Command>
      <CommandInput aria-label="Search" />
      <CommandList>
        <CommandEmpty>Nothing</CommandEmpty>
        <CommandGroup heading="Ingest">
          <CommandItem value="Upload a batch" onSelect={onSelect}>
            Upload a batch
          </CommandItem>
          <CommandItem value="Import from URL" disabled onSelect={onSelect}>
            Import from URL
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Schema">
          <CommandItem value="Edit classes" keywords={["labels"]} onSelect={onSelect}>
            Edit classes
          </CommandItem>
          <CommandItem value="Café" onSelect={onSelect}>
            Café
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

describe("Command", () => {
  it("runs an item on Enter and on click, with its value", async () => {
    const user = userEvent.setup();
    const ran: string[] = [];
    render(palette((value) => ran.push(value)));
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{Enter}");
    await user.click(screen.getByRole("option", { name: "Edit classes" }));
    expect(ran).toEqual(["Upload a batch", "Edit classes"]);
  });

  it("moves the highlight to the first and last item with Home and End, and does not wrap", async () => {
    const user = userEvent.setup();
    render(palette());
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{End}");
    expect(active(input)).toBe("Café");
    await user.keyboard("{ArrowDown}");
    expect(active(input)).toBe("Café");
    await user.keyboard("{Home}");
    expect(active(input)).toBe("Upload a batch");
  });

  it("matches the letters of the query in order (fuzzy), and an item's keywords", async () => {
    const user = userEvent.setup();
    render(palette());
    const input = screen.getByRole("combobox");
    await user.type(input, "ubc");
    expect(options()).toEqual(["Upload a batch"]);
    await user.clear(input);
    await user.type(input, "labels");
    expect(options()).toEqual(["Edit classes"]);
  });

  it("searches an item's `value`, not the text it shows", async () => {
    const user = userEvent.setup();
    render(
      <Command>
        <CommandInput aria-label="Search" />
        <CommandList>
          <CommandItem value="rb-04">Nova</CommandItem>
          <CommandItem value="rb-07">Atlas</CommandItem>
        </CommandList>
      </Command>,
    );
    await user.type(screen.getByRole("combobox"), "atlas");
    expect(options()).toEqual([]);
  });

  it("does not match across accents, so 'cafe' does not find 'Café'", async () => {
    const user = userEvent.setup();
    render(palette());
    await user.type(screen.getByRole("combobox"), "cafe");
    expect(options()).toEqual([]);
  });

  it("skips a disabled item with the arrow keys and does not run it", async () => {
    const user = userEvent.setup();
    const ran: string[] = [];
    render(palette((value) => ran.push(value)));
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.keyboard("{ArrowDown}");
    expect(active(input)).toBe("Edit classes");
    await user.click(screen.getByRole("option", { name: "Import from URL" }));
    expect(ran).toEqual([]);
  });

  it("hides the separator and the groups with no match while a query is typed", async () => {
    const user = userEvent.setup();
    render(palette());
    expect(document.querySelectorAll("[data-slot=command-separator]")).toHaveLength(1);
    await user.type(screen.getByRole("combobox"), "upload");
    expect(document.querySelectorAll("[data-slot=command-separator]")).toHaveLength(0);
    const shown = [...document.querySelectorAll("[data-slot=command-group]")].filter(
      (group) => !group.hasAttribute("hidden"),
    );
    expect(shown).toHaveLength(1);
  });

  it("hides the separator from the accessibility tree: a listbox cannot own a separator", () => {
    render(palette());
    const separator = screen.getByRole("listbox").querySelector("[data-slot=command-separator]");
    expect(separator).not.toBeNull();
    expect(separator?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.queryByRole("separator")).toBeNull();
  });

  it("is a listbox only while an item matches: the empty message is not an empty listbox", async () => {
    const user = userEvent.setup();
    render(palette());
    const input = screen.getByRole("combobox");
    expect(screen.getByRole("listbox")).toBeTruthy();
    await user.type(input, "zzz");
    expect(await screen.findByText("Nothing")).toBeTruthy();
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.queryAllByRole("option")).toEqual([]);
    await user.clear(input);
    expect(screen.getByRole("listbox")).toBeTruthy();
    expect(screen.getAllByRole("option").length).toBeGreaterThan(0);
  });

  it("announces the result count in a live region of its own; the empty message stays silent", async () => {
    const user = userEvent.setup();
    render(palette());
    await user.type(screen.getByRole("combobox"), "zzz");
    const empty = await screen.findByText("Nothing");
    // cmdk's empty message is not a live region; the status region says "No results" instead.
    expect(empty.closest("[aria-live]")).toBeNull();
    const live = [...document.querySelectorAll("[aria-live]")];
    expect(live.map((region) => region.getAttribute("data-slot"))).toEqual(["command-status"]);
    expect(Object.keys(api)).toContain("CommandLoading");
  });

  it("takes results loaded elsewhere with shouldFilter={false}", async () => {
    const user = userEvent.setup();
    function Remote() {
      const [items, setItems] = useState<string[]>([]);
      return (
        <Command shouldFilter={false}>
          <CommandInput
            aria-label="Remote"
            onValueChange={(value) => {
              setTimeout(() => setItems(value ? [`${value}-1`, `${value}-2`] : []), 10);
            }}
          />
          <CommandList>
            {items.map((item) => (
              <CommandItem key={item} value={item}>
                {item}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      );
    }
    render(<Remote />);
    await user.type(screen.getByRole("combobox"), "x");
    await waitFor(() => expect(options()).toEqual(["x-1", "x-2"]));
  });
});
