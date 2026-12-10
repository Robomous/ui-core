/**
 * Combobox (Base UI) and Command (cmdk) checked against the WAI-ARIA patterns
 * with UI SDK's `checkPattern`, beyond the one case each already has in
 * `patterns.test.tsx`: the variants a screen sees (groups, a disabled option,
 * several values as chips, the open popup, a separator) and the `listbox`
 * pattern. ADR 0001, *Combobox and Command evaluation* (#38), records the
 * results and what each problem means.
 *
 * Same rules as `patterns.test.tsx`: a case with no `known` problems must
 * pass; a known problem is expected, and the check fails when one goes away so
 * the list never outlives what it describes.
 *
 * The `listbox` pattern assumes roving focus (focus moves onto the options, Home
 * and End move among them). Both components keep focus in the text field and
 * point `aria-activedescendant` at the option, which is the combobox pattern
 * and is correct for them, so those two problems are recorded as the pattern not
 * applying, not as defects. The `combobox` pattern is the one that applies.
 *
 * The last block runs the same checks on UI SDK's own Combobox and Command, the
 * comparison column of the ADR. They need the three popup stubs UI SDK's docs
 * list for jsdom.
 */
import {
  Combobox as UiSdkCombobox,
  ComboboxContent as UiSdkComboboxContent,
  ComboboxInput as UiSdkComboboxInput,
  ComboboxList as UiSdkComboboxList,
} from "@ui-sdk/react/combobox";
import {
  Command as UiSdkCommand,
  CommandInput as UiSdkCommandInput,
  CommandItem as UiSdkCommandItem,
  CommandList as UiSdkCommandList,
} from "@ui-sdk/react/command";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { checkPattern, type Pattern } from "@ui-sdk/core/testing";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";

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
  ComboboxVirtualList,
  useComboboxAnchor,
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

// UI SDK's popups need these in jsdom (its docs, *Testing*). Used by the last block only.
HTMLElement.prototype.showPopover ??= function () {};
HTMLElement.prototype.hidePopover ??= function () {};
Element.prototype.getAnimations ??= () => [];
document.head.append(
  Object.assign(document.createElement("style"), {
    textContent: "[popover] { display: block !important }",
  }),
);

// ComboboxVirtualList scrolls its list to the highlight with `scrollTo`, which jsdom's elements lack.
Element.prototype.scrollTo ??= function () {};

type City = { value: string; label: string };
const CITIES: City[] = Array.from({ length: 1_000 }, (_, i) => ({
  value: `c${i}`,
  label: `City ${i}`,
}));

const virtualCities = () => (
  <Combobox items={CITIES} virtualized>
    <ComboboxInput aria-label="City" />
    <ComboboxContent>
      <ComboboxEmpty>No match</ComboboxEmpty>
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

interface Case {
  name: string;
  pattern: Pattern;
  render: () => ReactElement;
  /** The element checkPattern starts from. */
  root: () => Element;
  /** Run after rendering, before the check: open the popup. */
  open?: () => Promise<void>;
  /** Each problem the component is known to have, with why. Empty means it must pass. */
  known?: { problem: RegExp; because: string }[];
}

/** The listbox pattern wants focus on the options; a combobox keeps it in the field. */
const FOCUS_STAYS_IN_FIELD = {
  problem: /Home should move focus to the first option/,
  because:
    "the pattern does not apply: focus stays on the input with aria-activedescendant, and Home " +
    "and End move the caret there, as the APG combobox says",
};

const FRUIT = ["apple", "banana", "cherry"];

const groups = [
  { value: "Fruit", items: ["apple", "banana"] },
  { value: "Vegetables", items: ["carrot", "leek"] },
];

const openCombobox = async () => {
  await userEvent.click(screen.getByRole("combobox"));
  await screen.findByRole("listbox");
};

function MultipleCombobox() {
  const anchor = useComboboxAnchor();
  return (
    <Combobox items={FRUIT} multiple defaultValue={["apple"]}>
      <ComboboxChips ref={anchor}>
        <ComboboxValue>
          {(values: string[]) =>
            values.map((value) => <ComboboxChip key={value}>{value}</ComboboxChip>)
          }
        </ComboboxValue>
        <ComboboxChipsInput aria-label="Fruits" />
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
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

const palette = (separator: boolean) => (
  <Command label="Commands">
    <CommandInput aria-label="Search commands" />
    <CommandList>
      <CommandEmpty>Nothing matches.</CommandEmpty>
      <CommandGroup heading="Ingest">
        <CommandItem>Upload a batch</CommandItem>
        <CommandItem disabled>Import from URL</CommandItem>
      </CommandGroup>
      {separator ? <CommandSeparator /> : null}
      <CommandGroup heading="Schema">
        <CommandItem>Edit classes</CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
);

const ESCAPE_NO_POPUP = {
  problem: /Escape should close its popup/,
  because:
    "an inline Command's list is always shown, so there is no popup to close; Escape is " +
    "CommandDialog's, which closes the dialog (tests/components/command.test.tsx)",
};

const CASES: Case[] = [
  {
    name: "Combobox, groups and a disabled option",
    pattern: "combobox",
    render: () => (
      <Combobox items={groups}>
        <ComboboxInput aria-label="Food" />
        <ComboboxContent>
          <ComboboxEmpty>No match</ComboboxEmpty>
          <ComboboxList>
            {(group: { value: string; items: string[] }) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxLabel>{group.value}</ComboboxLabel>
                {group.items.map((item) => (
                  <ComboboxItem key={item} value={item} disabled={item === "banana"}>
                    {item}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    ),
    root: () => screen.getByRole("combobox", { name: "Food" }),
  },
  {
    name: "Combobox, multiple (chips)",
    pattern: "combobox",
    render: () => <MultipleCombobox />,
    root: () => screen.getByRole("combobox", { name: "Fruits" }),
  },
  {
    name: "Combobox, virtualized (ComboboxVirtualList)",
    pattern: "combobox",
    render: virtualCities,
    root: () => screen.getByRole("combobox", { name: "City" }),
  },
  {
    name: "Combobox, open virtual list",
    pattern: "listbox",
    render: virtualCities,
    open: openCombobox,
    root: () => screen.getByRole("listbox"),
    known: [FOCUS_STAYS_IN_FIELD],
  },
  {
    name: "Combobox, open popup list",
    pattern: "listbox",
    render: () => (
      <Combobox items={FRUIT}>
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
      </Combobox>
    ),
    open: openCombobox,
    root: () => screen.getByRole("listbox"),
    known: [FOCUS_STAYS_IN_FIELD],
  },
  {
    name: "Combobox, open popup list named by the call site",
    pattern: "listbox",
    render: () => (
      <Combobox items={FRUIT}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxList aria-label="Fruit">
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    ),
    open: openCombobox,
    root: () => screen.getByRole("listbox"),
    known: [FOCUS_STAYS_IN_FIELD],
  },
  {
    name: "Command, groups, a disabled item and no separator",
    pattern: "combobox",
    render: () => palette(false),
    root: () => screen.getByRole("combobox"),
    known: [ESCAPE_NO_POPUP],
  },
  {
    // checkPattern does not read separators: axe does, and tests/browser/a11y.spec.ts
    // excepts `aria-required-children` on the command demos until this is fixed.
    name: "Command, with a CommandSeparator",
    pattern: "combobox",
    render: () => palette(true),
    root: () => screen.getByRole("combobox"),
    known: [ESCAPE_NO_POPUP],
  },
  {
    name: "Command, its list",
    pattern: "listbox",
    render: () => palette(false),
    root: () => screen.getByRole("listbox"),
    known: [
      {
        problem: /can't take focus/,
        because:
          "the pattern does not apply: cmdk keeps focus in the input and marks the option with " +
          "aria-selected and aria-activedescendant, as the APG combobox says",
      },
    ],
  },
];

/** The same checks on UI SDK's own parts: what a re-foundation would give. */
const REFERENCE: Case[] = [
  {
    name: "UI SDK Combobox",
    pattern: "combobox",
    render: () => (
      <UiSdkCombobox items={FRUIT.map((value) => ({ value, label: value }))}>
        <UiSdkComboboxInput aria-label="Fruit" />
        <UiSdkComboboxContent>
          <UiSdkComboboxList />
        </UiSdkComboboxContent>
      </UiSdkCombobox>
    ),
    root: () => screen.getByRole("combobox", { name: "Fruit" }),
  },
  {
    name: "UI SDK Command",
    pattern: "combobox",
    render: () => (
      <UiSdkCommand>
        <UiSdkCommandInput aria-label="Search" />
        <UiSdkCommandList>
          {FRUIT.map((value) => (
            <UiSdkCommandItem key={value} value={value}>
              {value}
            </UiSdkCommandItem>
          ))}
        </UiSdkCommandList>
      </UiSdkCommand>
    ),
    root: () => screen.getByRole("combobox"),
    known: [ESCAPE_NO_POPUP],
  },
  {
    name: "UI SDK Command, its list",
    pattern: "listbox",
    render: () => (
      <UiSdkCommand>
        <UiSdkCommandInput aria-label="Search" />
        <UiSdkCommandList>
          {FRUIT.map((value) => (
            <UiSdkCommandItem key={value} value={value}>
              {value}
            </UiSdkCommandItem>
          ))}
        </UiSdkCommandList>
      </UiSdkCommand>
    ),
    root: () => screen.getByRole("listbox"),
    known: [
      {
        problem: /can't take focus/,
        because: "the same model as cmdk: focus stays in the input",
      },
    ],
  },
];

async function problems(root: Element, pattern: Pattern): Promise<string> {
  let error: unknown;
  await act(async () => {
    try {
      await checkPattern(root, pattern);
    } catch (caught) {
      error = caught;
    }
  });
  return error === undefined ? "" : String(error instanceof Error ? error.message : error);
}

async function check(c: Case): Promise<void> {
  render(c.render());
  await c.open?.();
  const report = await problems(c.root(), c.pattern);
  const lines = report
    .split("\n")
    .filter((line) => line.startsWith("- "))
    .map((line) => line.slice(2));
  const known = c.known ?? [];
  const unexpected = lines.filter((line) => !known.some((k) => k.problem.test(line)));
  expect(unexpected, report).toEqual([]);
  const gone = known.filter((k) => !lines.some((line) => k.problem.test(line)));
  expect(
    gone.map((k) => k.because),
    "a known problem no longer occurs: remove it from the case",
  ).toEqual([]);
}

describe("WAI-ARIA patterns for Combobox and Command (checkPattern)", () => {
  it.each(CASES.map((c) => [c.name, c] as const))("%s", async (_name, c) => check(c));
});

describe("the same checks on UI SDK's Combobox and Command, for comparison", () => {
  it.each(REFERENCE.map((c) => [c.name, c] as const))("%s", async (_name, c) => check(c));
});
