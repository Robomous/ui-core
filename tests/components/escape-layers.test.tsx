/**
 * Escape and stacked layers: the key closes the topmost layer only, however soon it is pressed
 * after that layer opens (radix-ui/primitives#4143).
 */

import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Dialog, DialogContent, DialogTitle } from "../../src/components/dialog";
import { Drawer, DrawerContent, DrawerTitle } from "../../src/components/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../src/components/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "../../src/components/popover";
import { Select, SelectContent, SelectItem, SelectTrigger } from "../../src/components/select";
import { Sheet, SheetContent, SheetTitle } from "../../src/components/sheet";

type LayerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: React.ReactNode;
};

const lowerLayers = {
  Dialog: ({ children, ...props }: LayerProps) => (
    <Dialog {...props}>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>Lower</DialogTitle>
        {children}
      </DialogContent>
    </Dialog>
  ),
  Sheet: ({ children, ...props }: LayerProps) => (
    <Sheet {...props}>
      <SheetContent aria-describedby={undefined}>
        <SheetTitle>Lower</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  ),
  Drawer: ({ children, ...props }: LayerProps) => (
    <Drawer {...props}>
      <DrawerContent aria-describedby={undefined}>
        <DrawerTitle>Lower</DrawerTitle>
        {children}
      </DrawerContent>
    </Drawer>
  ),
};

const upperLayers = {
  Dialog: (props: LayerProps) => (
    <Dialog {...props}>
      <DialogContent aria-describedby={undefined} data-testid="upper">
        <DialogTitle>Upper</DialogTitle>
      </DialogContent>
    </Dialog>
  ),
  Sheet: (props: LayerProps) => (
    <Sheet {...props}>
      <SheetContent aria-describedby={undefined} data-testid="upper">
        <SheetTitle>Upper</SheetTitle>
      </SheetContent>
    </Sheet>
  ),
  Drawer: (props: LayerProps) => (
    <Drawer {...props}>
      <DrawerContent aria-describedby={undefined} data-testid="upper">
        <DrawerTitle>Upper</DrawerTitle>
      </DrawerContent>
    </Drawer>
  ),
  Popover: (props: LayerProps) => (
    <Popover {...props}>
      <PopoverTrigger>Anchor</PopoverTrigger>
      <PopoverContent data-testid="upper">Upper</PopoverContent>
    </Popover>
  ),
  DropdownMenu: (props: LayerProps) => (
    <DropdownMenu {...props}>
      <DropdownMenuTrigger>Anchor</DropdownMenuTrigger>
      <DropdownMenuContent data-testid="upper">
        <DropdownMenuItem>Upper</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  Select: (props: LayerProps) => (
    <Select {...props}>
      <SelectTrigger aria-label="Anchor" />
      <SelectContent data-testid="upper">
        <SelectItem value="a">Upper</SelectItem>
      </SelectContent>
    </Select>
  ),
};

type Lower = keyof typeof lowerLayers;
type Upper = keyof typeof upperLayers;

const pairs = (Object.keys(lowerLayers) as Lower[]).flatMap((lower) =>
  (Object.keys(upperLayers) as Upper[]).map((upper) => [upper, lower] as const),
);

function setup(upper: Upper, lower: Lower) {
  const onLowerChange = vi.fn();
  const onUpperChange = vi.fn();
  const LowerLayer = lowerLayers[lower];
  const UpperLayer = upperLayers[upper];

  function Stack() {
    const [lowerOpen, setLowerOpen] = React.useState(true);
    const [upperOpen, setUpperOpen] = React.useState(false);
    return (
      <LowerLayer
        open={lowerOpen}
        onOpenChange={(open) => {
          onLowerChange(open);
          setLowerOpen(open);
        }}
      >
        <button type="button" onClick={() => setUpperOpen(true)}>
          Open upper
        </button>
        <UpperLayer
          open={upperOpen}
          onOpenChange={(open) => {
            onUpperChange(open);
            setUpperOpen(open);
          }}
        />
      </LowerLayer>
    );
  }

  render(<Stack />);
  return { onLowerChange, onUpperChange };
}

/** Sends Escape in the microtask that follows the upper layer's insertion in the document. */
function escapeOnInsertion() {
  return new Promise<void>((resolve) => {
    const observer = new MutationObserver(() => {
      const content = screen.queryByTestId("upper");
      if (!content) return;
      observer.disconnect();
      content.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
      );
      resolve();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
}

function setActEnvironment(value: boolean) {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = value;
}

describe("Escape with stacked layers", () => {
  afterEach(() => setActEnvironment(true));

  it.each(pairs)("sent as a %s appears, leaves the %s underneath open", async (upper, lower) => {
    const { onLowerChange } = setup(upper, lower);
    const sent = escapeOnInsertion();

    // A bare click: `act` would flush the effects this test needs to run ahead of.
    setActEnvironment(false);
    screen.getByRole("button", { name: "Open upper" }).click();
    await sent;
    setActEnvironment(true);
    await act(async () => {});

    expect(onLowerChange).not.toHaveBeenCalled();
    expect(screen.queryByText("Lower")).not.toBeNull();
  });

  it.each(pairs)("closes the %s first, then the %s", async (upper, lower) => {
    const user = userEvent.setup();
    const { onLowerChange, onUpperChange } = setup(upper, lower);
    await user.click(screen.getByRole("button", { name: "Open upper" }));
    await screen.findByTestId("upper");

    await user.keyboard("{Escape}");
    expect(onUpperChange).toHaveBeenCalledExactlyOnceWith(false);
    expect(onLowerChange).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByTestId("upper")).toBeNull());

    await user.keyboard("{Escape}");
    expect(onLowerChange).toHaveBeenCalledExactlyOnceWith(false);
  });
});
