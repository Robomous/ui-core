/**
 * A part tagged `@virtual` writes a `data-slot` that never reaches the page, and the generated
 * docs say so (#109). The tag is only honest if it is true, so this renders each one open and
 * looks: a Radix or Base UI root, portal or provider renders no element, and the attribute has
 * nothing to sit on. Without this a slot the docs offer as a selector could be a slot nothing
 * carries, which is how `[data-slot="select"]` came to be listed for a part that never has it.
 */
import path from "node:path";

import * as React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { extractAll } from "../../examples/catalog/scripts/extract-api";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxValue,
  ContextMenu,
  ContextMenuContent,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../src/index";

const REPO = path.resolve(import.meta.dirname, "..", "..");

interface Case {
  /** The `@virtual` parts this composition holds. */
  parts: string[];
  /** A slot of a real part in the composition, proving the surface did render. */
  present: string;
  tree: React.ReactElement;
}

const FRUIT = [{ value: "fruit", items: ["apple"] }];

const cases: Case[] = [
  {
    parts: ["Select"],
    present: "select-content",
    tree: (
      <Select open>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>
    ),
  },
  {
    parts: ["Dialog", "DialogPortal"],
    present: "dialog-content",
    tree: (
      <Dialog open>
        <DialogTrigger>Open</DialogTrigger>
        <DialogPortal>
          <DialogContent>
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>Description</DialogDescription>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    ),
  },
  {
    parts: ["Sheet"],
    present: "sheet-content",
    tree: (
      <Sheet open>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetTitle>Title</SheetTitle>
          <SheetDescription>Description</SheetDescription>
        </SheetContent>
      </Sheet>
    ),
  },
  {
    parts: ["Drawer", "DrawerPortal"],
    present: "drawer-content",
    tree: (
      <Drawer open>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerPortal>
          <DrawerContent>
            <DrawerTitle>Title</DrawerTitle>
            <DrawerDescription>Description</DrawerDescription>
          </DrawerContent>
        </DrawerPortal>
      </Drawer>
    ),
  },
  {
    parts: ["DropdownMenu", "DropdownMenuPortal", "DropdownMenuSub"],
    present: "dropdown-menu-sub-trigger",
    tree: (
      <DropdownMenu open>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent>
            <DropdownMenuSub open>
              <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenu>
    ),
  },
  {
    parts: ["ContextMenu", "ContextMenuPortal", "ContextMenuSub"],
    present: "context-menu-trigger",
    tree: (
      <ContextMenu>
        <ContextMenuTrigger>Right-click</ContextMenuTrigger>
        <ContextMenuPortal>
          <ContextMenuContent>
            <ContextMenuSub>
              <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
            </ContextMenuSub>
          </ContextMenuContent>
        </ContextMenuPortal>
      </ContextMenu>
    ),
  },
  {
    parts: ["Popover"],
    present: "popover-content",
    tree: (
      <Popover open>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Content</PopoverContent>
      </Popover>
    ),
  },
  {
    parts: ["HoverCard"],
    present: "hover-card-content",
    tree: (
      <HoverCard open>
        <HoverCardTrigger>Hover</HoverCardTrigger>
        <HoverCardContent>Content</HoverCardContent>
      </HoverCard>
    ),
  },
  {
    parts: ["Tooltip", "TooltipProvider"],
    present: "tooltip-content",
    tree: (
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Hover</TooltipTrigger>
          <TooltipContent>Content</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ),
  },
  {
    parts: ["ComboboxValue"],
    present: "input-group-control",
    tree: (
      <Combobox items={["apple"]} multiple defaultValue={["apple"]}>
        <ComboboxValue>{(values: string[]) => values.join(", ")}</ComboboxValue>
        <ComboboxInput aria-label="Fruit" />
      </Combobox>
    ),
  },
  {
    parts: ["ComboboxCollection"],
    present: "combobox-group",
    tree: (
      <Combobox items={FRUIT} open>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent>
          <ComboboxList>
            {(group: (typeof FRUIT)[number]) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxLabel>{group.value}</ComboboxLabel>
                <ComboboxCollection>
                  {(item: string) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    ),
  },
];

const virtual = new Map(
  extractAll(REPO).flatMap((api) =>
    api.parts.filter((part) => part.virtualSlots.length > 0).map((part) => [part.name, part]),
  ),
);

describe("a part tagged @virtual renders no element", () => {
  it("is covered here, and nothing here is untagged", () => {
    const covered = cases.flatMap((c) => c.parts).sort();
    expect(covered).toEqual([...virtual.keys()].sort());
  });

  it.each(cases.map((c) => [c.parts.join(", "), c] as const))("%s", (_, c) => {
    const { baseElement } = render(c.tree);
    const slots = new Set(
      [...baseElement.querySelectorAll("[data-slot]")].map((node) =>
        node.getAttribute("data-slot"),
      ),
    );
    expect(slots, "the composition did not render").toContain(c.present);
    for (const name of c.parts) {
      for (const slot of virtual.get(name)?.virtualSlots ?? []) {
        expect(slots, `${name} lists ${slot} as virtual, yet it is in the page`).not.toContain(
          slot,
        );
      }
    }
  });
});
