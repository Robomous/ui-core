/**
 * Each component checked against its WAI-ARIA Authoring Practices pattern with
 * UI SDK's `checkPattern` (`@ui-sdk/core/testing`). It reads roles, names,
 * states and id references from the rendered DOM, then drives the pattern's
 * keys (arrows, Home and End, typeahead, Escape, Enter, Space) and checks
 * that focus never falls to `<body>`. It works on any DOM, so it checks the
 * Radix, Base UI and cmdk components as they are, without migrating anything
 * (ADR 0001, section 2).
 *
 * This complements the behaviour tests beside it; it is not a certification.
 * Its rules are stricter than the APG in three places: Home and End are
 * required in a listbox, tabs and a toolbar; a modal dialog needs
 * `aria-modal="true"`; a tablist needs a name.
 *
 * Every component in the table has a status. "pass" must pass; any other
 * status is the issue that will make it pass, and its check is expected to
 * fail until then, so the day it starts passing the table has to change.
 *
 * | Component | Pattern | Status |
 * | --- | --- | --- |
 * | Accordion | accordion | passes |
 * | Collapsible | disclosure | passes |
 * | Checkbox | checkbox | passes |
 * | Switch | switch | passes |
 * | Slider | slider | passes |
 * | Dialog | dialog | passes |
 * | DropdownMenu | menu | passes |
 * | ContextMenu | menu | passes with a focusable trigger (see #39) |
 * | Combobox | combobox | passes |
 * | Tabs | tabs | Radix roving-focus container takes Tab; covered by a behaviour test |
 * | Tabs (vertical) | tabs | as Tabs, with Up/Down in place of Left/Right |
 * | RadioGroup | radio-group | Radix roving focus and held-arrow check; covered by a behaviour test |
 * | ToggleGroup (single) | radio-group | as RadioGroup, and Up/Down ignored when horizontal |
 * | Select | combobox | Radix moves DOM focus into the listbox (deviation of the primitive) |
 * | Command (inline) | combobox | no popup to close with Escape (always-open list) |
 * | CodeBlock (tabs switcher) | tabs | passes |
 * | DestructiveActionModal | alertdialog | passes (focus returned to the opener, #64) |
 * | NumberStepper | spinbutton | no `checkPattern` pattern; keys asserted in number-stepper.test.tsx. Deviation of the primitive: a textbox with `aria-roledescription`, no `role="spinbutton"` or `aria-valuenow` |
 * | ResizeHandle | window splitter | no `checkPattern` pattern; roles and keys asserted in resize-handle.test.tsx. Enter collapses and restores a `collapsible` handle, and resets one that is not; deviation by decision: the value is in pixels with `aria-valuetext` |
 * | FilterBar | toolbar | a chip's × is outside the roving order by decision (#267): Delete removes the chip; covered by a behaviour test |
 *
 * Not applicable: `menubar`, `tree` (no such component), `listbox`
 * (no standalone listbox; Select and Command cover its use). DestructiveActionModal
 * is the one `alertdialog`: a Dialog with that role (#94).
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { checkPattern, type Pattern } from "@ui-sdk/core/testing";
import { useState, type ReactElement } from "react";
import { describe, expect, it } from "vitest";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../src/components/accordion";
import { Checkbox } from "../../src/components/checkbox";
import { CodeBlock } from "../../src/components/code-block";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../src/components/collapsible";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../../src/components/combobox";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../src/components/command";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "../../src/components/context-menu";
import { DestructiveActionModal } from "../../src/components/destructive-action-modal";
import { FilterBar } from "../../src/components/filter-bar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../../src/components/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../src/components/dropdown-menu";
import { Label } from "../../src/components/label";
import { RadioGroup, RadioGroupItem } from "../../src/components/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../src/components/select";
import { Slider } from "../../src/components/slider";
import { Switch } from "../../src/components/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../src/components/tabs";
import { ToggleGroup, ToggleGroupItem } from "../../src/components/toggle-group";

interface Case {
  name: string;
  pattern: Pattern;
  render: () => ReactElement;
  /** The element checkPattern starts from: the widget, or one around it. */
  root: () => Element;
  /** Run after rendering, before the check: open a menu or a dialog. */
  open?: () => Promise<void>;
  /**
   * The problems this component is known to have, each with why. Empty means
   * it must pass. The check fails on any other problem, and also when a known
   * one is gone, so this list never outlives what it describes.
   */
  known?: { problem: RegExp; because: string }[];
}

/** Radix's roving focus puts tabindex=0 on the group and forwards focus to the active item. */
const RADIX_ROVING = {
  problem: /takes Tab, but the (active tab|checked radio)/,
  because:
    "Radix's roving-focus container is the tab stop and forwards focus to the active item on " +
    "focus; a real Tab lands on that item (behaviour tests: Tabs and RadioGroup in " +
    "tests/components/components.test.tsx)",
};

/** Radix checks a radio on focus only while the arrow is still held; checkPattern sends keydown and keyup in one tick. */
const RADIX_HELD_ARROW = {
  problem: /Arrow(Up|Down|Left|Right) should check the radio it moves to/,
  because:
    "Radix checks the newly focused radio only while the arrow is still down; checkPattern " +
    "presses and releases in one tick. A real key press checks it (RadioGroup behaviour test " +
    "presses and releases as two steps)",
};

const CASES: Case[] = [
  {
    name: "Tabs",
    pattern: "tabs",
    render: () => (
      <Tabs defaultValue="a">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a">Alpha</TabsTrigger>
          <TabsTrigger value="b">Bravo</TabsTrigger>
          <TabsTrigger value="c">Charlie</TabsTrigger>
        </TabsList>
        <TabsContent value="a">One</TabsContent>
        <TabsContent value="b">Two</TabsContent>
        <TabsContent value="c">Three</TabsContent>
      </Tabs>
    ),
    root: () => screen.getByRole("tablist").parentElement!,
    known: [RADIX_ROVING],
  },
  {
    name: "Tabs (vertical)",
    pattern: "tabs",
    render: () => (
      <Tabs defaultValue="a" orientation="vertical">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a">Alpha</TabsTrigger>
          <TabsTrigger value="b">Bravo</TabsTrigger>
          <TabsTrigger value="c">Charlie</TabsTrigger>
        </TabsList>
        <TabsContent value="a">One</TabsContent>
        <TabsContent value="b">Two</TabsContent>
        <TabsContent value="c">Three</TabsContent>
      </Tabs>
    ),
    root: () => screen.getByRole("tablist").parentElement!,
    known: [RADIX_ROVING],
  },
  {
    name: "CodeBlock (tabs switcher)",
    pattern: "tabs",
    render: () => (
      <CodeBlock
        switcher="tabs"
        variants={[
          { label: "TypeScript", language: "ts", code: "const a = 1;" },
          { label: "Python", language: "py", code: "a = 1" },
        ]}
      />
    ),
    root: () => screen.getByRole("tablist").parentElement!,
  },
  {
    // With a header the tablist sits inside the figcaption, so the figure is the root.
    name: "CodeBlock (tabs switcher, with a header)",
    pattern: "tabs",
    render: () => (
      <CodeBlock
        switcher="tabs"
        variants={[
          { label: "TypeScript", language: "ts", code: "const a = 1;", filename: "a.ts" },
          { label: "Python", language: "py", code: "a = 1", filename: "a.py" },
        ]}
      />
    ),
    root: () => screen.getByRole("tablist").closest("figure")!,
  },
  {
    name: "Accordion",
    pattern: "accordion",
    render: () => (
      <Accordion type="single" collapsible>
        {["Alpha", "Bravo", "Charlie"].map((label) => (
          <AccordionItem key={label} value={label}>
            <AccordionTrigger>{label}</AccordionTrigger>
            <AccordionContent>{label} body</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    ),
    root: () => screen.getByRole("button", { name: "Alpha" }).closest('[data-slot="accordion"]')!,
  },
  {
    name: "Collapsible",
    pattern: "disclosure",
    render: () => (
      <Collapsible>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>Hidden details</CollapsibleContent>
      </Collapsible>
    ),
    root: () => screen.getByRole("button", { name: "Details" }).parentElement!,
  },
  {
    name: "Checkbox",
    pattern: "checkbox",
    render: () => (
      <div>
        <Checkbox id="terms" />
        <Label htmlFor="terms">Accept terms</Label>
      </div>
    ),
    root: () => screen.getByRole("checkbox"),
  },
  {
    name: "Switch",
    pattern: "switch",
    render: () => (
      <div>
        <Switch id="wifi" />
        <Label htmlFor="wifi">Wi-Fi</Label>
      </div>
    ),
    root: () => screen.getByRole("switch"),
  },
  {
    name: "RadioGroup",
    pattern: "radio-group",
    render: () => (
      <RadioGroup defaultValue="a" aria-label="Plan">
        {["a", "b", "c"].map((value) => (
          <div key={value}>
            <RadioGroupItem id={`plan-${value}`} value={value} />
            <Label htmlFor={`plan-${value}`}>Plan {value}</Label>
          </div>
        ))}
      </RadioGroup>
    ),
    root: () => screen.getByRole("radiogroup"),
    known: [RADIX_ROVING, RADIX_HELD_ARROW],
  },
  {
    name: "Slider",
    pattern: "slider",
    render: () => <Slider defaultValue={[40]} max={100} aria-label="Volume" />,
    root: () => screen.getByRole("slider").closest('[data-slot="slider"]')!,
  },
  {
    name: "ToggleGroup (single)",
    pattern: "radio-group",
    render: () => (
      <ToggleGroup type="single" defaultValue="left" aria-label="Alignment">
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="center">Center</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
      </ToggleGroup>
    ),
    // Radix renders a single-select ToggleGroup as a radiogroup of radios.
    root: () => screen.getByRole("radiogroup", { name: "Alignment" }),
    known: [
      RADIX_ROVING,
      RADIX_HELD_ARROW,
      {
        problem: /Arrow(Up|Down) should move focus to the (next|previous) radio/,
        because:
          "a horizontal Radix ToggleGroup moves focus with Left and Right only, where the APG " +
          "radio group also takes Up and Down; Left and Right work (behaviour test: Toggle " +
          "and ToggleGroup in tests/components/components.test.tsx)",
      },
    ],
  },
  {
    name: "Dialog",
    pattern: "dialog",
    render: () => (
      <Dialog>
        <DialogTrigger>Rename</DialogTrigger>
        <DialogContent>
          <DialogTitle>Rename</DialogTitle>
          <DialogDescription>Give it a new name.</DialogDescription>
          <input aria-label="Name" />
        </DialogContent>
      </Dialog>
    ),
    open: () => userEvent.click(screen.getByRole("button", { name: "Rename" })),
    root: () => screen.getByRole("dialog"),
  },
  {
    // A confirmation is an alertdialog (APG), on the Dialog base: `role="alertdialog"` on its
    // content, with outside-click dismissal and the typed input taking initial focus kept (#94).
    name: "DestructiveActionModal",
    pattern: "alertdialog",
    render: () => <ConfirmDelete />,
    open: () => userEvent.click(screen.getByRole("button", { name: "Delete dataset" })),
    root: () => screen.getByRole("alertdialog"),
  },
  {
    name: "DropdownMenu",
    pattern: "menu",
    render: () => (
      <DropdownMenu>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Edit</DropdownMenuItem>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
          <DropdownMenuItem>Archive</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
    open: () => userEvent.click(screen.getByRole("button", { name: "Actions" })),
    // Open, the menu hides the rest of the page, its trigger included.
    root: () => screen.getByRole("button", { name: "Actions", hidden: true }),
  },
  {
    name: "ContextMenu",
    pattern: "menu",
    render: () => (
      <ContextMenu>
        {/* Focusable, so a keyboard can open it (Shift+F10, the Menu key) and focus can return. */}
        <ContextMenuTrigger tabIndex={0}>Frame</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
          <ContextMenuItem>Download</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ),
    open: async () => {
      screen.getByText("Frame").focus();
      fireEvent.contextMenu(screen.getByText("Frame"));
      await screen.findByRole("menu");
    },
    root: () => screen.getByRole("menu"),
  },
  {
    name: "Select",
    pattern: "combobox",
    render: () => (
      <Select defaultValue="a">
        <SelectTrigger aria-label="Model">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Alpha</SelectItem>
          <SelectItem value="b">Bravo</SelectItem>
          <SelectItem value="c">Charlie</SelectItem>
        </SelectContent>
      </Select>
    ),
    root: () => screen.getByRole("combobox"),
    known: [
      {
        problem: /ArrowDown moved DOM focus to div\[role=option\]/,
        because:
          "Radix Select moves DOM focus into its listbox instead of keeping it on the combobox " +
          "with aria-activedescendant; a deviation of the primitive, not fixable without " +
          "replacing it (ADR 0001 keeps Radix here)",
      },
    ],
  },
  {
    name: "Combobox",
    pattern: "combobox",
    render: () => (
      <Combobox items={["apple", "banana", "cherry"]}>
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
    root: () => screen.getByRole("combobox", { name: "Fruit" }),
  },
  {
    name: "Command",
    pattern: "combobox",
    render: () => (
      <Command label="Commands">
        <CommandInput placeholder="Search" aria-label="Search commands" />
        <CommandList>
          <CommandGroup heading="Actions">
            <CommandItem>Open</CommandItem>
            <CommandItem>Save</CommandItem>
            <CommandItem>Close</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    ),
    root: () => screen.getByRole("combobox"),
    known: [
      {
        problem: /Escape should close its popup/,
        because:
          "an inline Command's list is always shown, so there is no popup to close; Escape is " +
          "CommandDialog's, which closes the dialog (tests/components/command.test.tsx)",
      },
    ],
  },
  {
    // With one chip applied, so the row holds pills, a chip (and its pointer-only ×) and «+ Filter».
    name: "FilterBar",
    pattern: "toolbar",
    render: () => (
      <FilterBar
        showSearch={false}
        defaultValues={{ status: ["paid"] }}
        filters={[
          {
            id: "status",
            label: "Status",
            type: "options",
            quick: true,
            options: [{ value: "paid", label: "Paid" }],
          },
          { id: "date", label: "Date", type: "date-range", quick: true },
          { id: "client", label: "Client", type: "options", options: [] },
        ]}
      />
    ),
    root: () => screen.getByRole("toolbar"),
    known: [
      {
        problem: /should move focus to the (next|previous) control, button, but focus went to/,
        because:
          "by decision (#267), a chip's × is a pointer target outside the roving order: Delete " +
          "and Backspace remove the focused chip, so the arrows step chip to chip. It stays named " +
          "and in the accessibility tree for touch screen readers, which have no Delete key " +
          "(behaviour tests: tests/components/filter-bar.test.tsx)",
      },
    ],
  },
];

/** The modal's caller owns `open`; this is the smallest caller, with a trigger to return focus to. */
function ConfirmDelete() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Delete dataset
      </button>
      <DestructiveActionModal
        open={open}
        onOpenChange={setOpen}
        title="Delete dataset"
        description="This removes the dataset and its batches."
        verificationPhrase="shelf-inspection"
        confirmLabel="Delete dataset"
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}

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

describe("WAI-ARIA patterns (checkPattern)", () => {
  it.each(CASES.map((c) => [c.name, c] as const))("%s", async (_name, c) => {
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
      "a known problem no longer occurs: remove it from CASES",
    ).toEqual([]);
  });
});
