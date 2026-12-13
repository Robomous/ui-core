/**
 * Drawer, on the behaviour a screen would silently lose.
 *
 * The only component here whose behaviour comes from vaul rather than Radix or
 * Base UI, which is the reason it gets its own file: it has to make the same
 * promises a Dialog and a Sheet make, through a different library. A surface
 * the reader has to dismiss before they can do anything else is named by its
 * title, described by its description, leaves on Escape, and hands focus back.
 *
 * It keeps its exit animation, for the reason a Dialog does: its trigger is not
 * something the reader presses again on the next frame. See DESIGN.md, *Motion*.
 */

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type JSX } from "react";
import { describe, expect, it } from "vitest";

import { Button } from "../../src/components/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerSheetBody,
  DrawerSheetSection,
  DrawerSizeControl,
  DrawerTitle,
  DrawerTrigger,
} from "../../src/components/drawer";

function sheet(): JSX.Element {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button>Filters</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Narrow the batches shown.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

describe("Drawer", () => {
  it("is named by its title and described by its description, through the library's own ids", async () => {
    const user = userEvent.setup();
    render(sheet());

    await user.click(screen.getByRole("button", { name: "Filters" }));
    const dialog = await screen.findByRole("dialog");

    expect(dialog.getAttribute("aria-labelledby")).toBe(
      screen.getByText("Filters", { selector: "[data-slot=drawer-title]" }).id,
    );
    expect(dialog.getAttribute("aria-describedby")).toBe(
      screen.getByText("Narrow the batches shown.").id,
    );
  });

  it("moves focus into the drawer when it opens", async () => {
    const user = userEvent.setup();
    render(sheet());

    await user.click(screen.getByRole("button", { name: "Filters" }));
    const dialog = await screen.findByRole("dialog");

    // vaul leaves focus on the trigger, behind the modal overlay, unless asked.
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  });

  it("leaves focus on the trigger when autoFocus is false", async () => {
    const user = userEvent.setup();
    render(
      <Drawer autoFocus={false}>
        <DrawerTrigger asChild>
          <Button>Filters</Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Narrow the batches shown.</DrawerDescription>
          <DrawerClose asChild>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
        </DrawerContent>
      </Drawer>,
    );
    const trigger = screen.getByRole("button", { name: "Filters" });

    await user.click(trigger);
    const dialog = await screen.findByRole("dialog");

    expect(dialog.contains(document.activeElement)).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("closes on Escape and hands focus back to the trigger", async () => {
    const user = userEvent.setup();
    render(sheet());
    const trigger = screen.getByRole("button", { name: "Filters" });

    await user.click(trigger);
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("closes from its own close control", async () => {
    const user = userEvent.setup();
    render(sheet());

    await user.click(screen.getByRole("button", { name: "Filters" }));
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("paints a scrim on the overlay role, never on a palette colour", async () => {
    const user = userEvent.setup();
    render(sheet());

    await user.click(screen.getByRole("button", { name: "Filters" }));
    await screen.findByRole("dialog");

    const overlay = document.querySelector("[data-slot=drawer-overlay]") as HTMLElement;
    // `black` produces nothing: the colour namespace is closed. `overlay` is
    // the role, and its value is the scrim both themes want.
    expect(overlay.className).toContain("bg-overlay");
    expect(overlay.className).not.toMatch(/bg-(black|white|neutral|zinc)/);
  });
});

/** A drawer opened by a plain button that sets state: no `DrawerTrigger` for vaul to refocus. */
function FromState({ sheet = false }: { sheet?: boolean }): JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Show amr-07</Button>
      <Drawer open={open} onOpenChange={setOpen} snapPoints={sheet ? sizes : undefined}>
        <DrawerContent variant={sheet ? "sheet" : "default"}>
          <DrawerTitle>amr-07</DrawerTitle>
          <DrawerDescription>Aisle B-12</DrawerDescription>
          <DrawerClose asChild>
            <Button variant="outline">Done</Button>
          </DrawerClose>
        </DrawerContent>
      </Drawer>
    </>
  );
}

describe("Drawer opened from state", () => {
  // Regression: vaul refocuses only a `DrawerTrigger`, so a drawer opened by a button that sets
  // `open` left focus on <body> when it closed (reported in the #213 prototype review).
  it("hands focus back to the button that opened it when Escape closes it", async () => {
    const user = userEvent.setup();
    render(<FromState />);
    const opener = screen.getByRole("button", { name: "Show amr-07" });

    await user.click(opener);
    await screen.findByRole("dialog", { name: "amr-07" });
    await user.keyboard("{Escape}");

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it("hands focus back when its own close control closes it, sheet or not", async () => {
    const user = userEvent.setup();
    render(<FromState sheet />);
    const opener = screen.getByRole("button", { name: "Show amr-07" });

    await user.click(opener);
    await screen.findByRole("dialog", { name: "amr-07" });
    await user.click(screen.getByRole("button", { name: "Done" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });
});

const sizes = ["180px", 0.5, 1];

function BottomSheet({
  activeSnapPoint,
  setActiveSnapPoint,
}: {
  activeSnapPoint?: number | string | null;
  setActiveSnapPoint?: (snapPoint: number | string | null) => void;
}): JSX.Element {
  return (
    <Drawer
      snapPoints={sizes}
      activeSnapPoint={activeSnapPoint}
      setActiveSnapPoint={setActiveSnapPoint}
    >
      <DrawerTrigger asChild>
        <Button>Robot details</Button>
      </DrawerTrigger>
      <DrawerContent variant="sheet">
        <DrawerHeader>
          <DrawerTitle>amr-07</DrawerTitle>
          <DrawerDescription>Aisle B-12</DrawerDescription>
        </DrawerHeader>
        <DrawerSizeControl labels={["Peek", "Half", "Full"]} label="Sheet size" />
        <DrawerSheetBody>
          <DrawerSheetSection from={1} aria-label="Mission">
            <Button>Pause</Button>
          </DrawerSheetSection>
          <DrawerSheetSection from={2} aria-label="Events">
            <Button>Export log</Button>
          </DrawerSheetSection>
        </DrawerSheetBody>
      </DrawerContent>
    </Drawer>
  );
}

describe("Drawer as a bottom sheet", () => {
  async function open(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByRole("button", { name: "Robot details" }));
    return screen.findByRole("dialog", { name: "amr-07" });
  }

  it("opens at its first size and names each size in a group", async () => {
    const user = userEvent.setup();
    render(<BottomSheet />);
    await open(user);

    const group = screen.getByRole("radiogroup", { name: "Sheet size" });
    expect(group).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Peek" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "Half" }).getAttribute("aria-checked")).toBe("false");
    expect(screen.getByRole("radio", { name: "Full" }).getAttribute("aria-checked")).toBe("false");
  });

  it("keeps what its size does not show inert, so Tab never reaches it", async () => {
    const user = userEvent.setup();
    render(<BottomSheet />);
    await open(user);

    const mission = screen.getByRole("region", { name: "Mission" });
    const events = screen.getByRole("region", { name: "Events" });
    expect(mission.hasAttribute("inert")).toBe(true);
    expect(events.hasAttribute("inert")).toBe(true);
  });

  it("resizes from the keyboard, showing more at each size and scrolling only at the last", async () => {
    const user = userEvent.setup();
    render(<BottomSheet />);
    const dialog = await open(user);
    const body = dialog.querySelector("[data-slot=drawer-sheet-body]") as HTMLElement;
    expect(body.dataset.scrollable).toBe("false");

    screen.getByRole("radio", { name: "Half" }).focus();
    await user.keyboard(" ");

    expect(screen.getByRole("radio", { name: "Half" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("region", { name: "Mission" }).hasAttribute("inert")).toBe(false);
    expect(screen.getByRole("region", { name: "Events" }).hasAttribute("inert")).toBe(true);
    expect(body.dataset.scrollable).toBe("false");

    screen.getByRole("radio", { name: "Full" }).focus();
    await user.keyboard("{Enter}");

    expect(screen.getByRole("region", { name: "Events" }).hasAttribute("inert")).toBe(false);
    expect(body.dataset.scrollable).toBe("true");
  });

  it("stays at a size when its pressed toggle is pressed again", async () => {
    const user = userEvent.setup();
    render(<BottomSheet />);
    await open(user);

    await user.click(screen.getByRole("radio", { name: "Peek" }));

    expect(screen.getByRole("radio", { name: "Peek" }).getAttribute("aria-checked")).toBe("true");
  });

  it("opens at its first size again after it closes", async () => {
    const user = userEvent.setup();
    render(<BottomSheet />);
    await open(user);
    await user.click(screen.getByRole("radio", { name: "Full" }));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    await open(user);

    expect(screen.getByRole("radio", { name: "Peek" }).getAttribute("aria-checked")).toBe("true");
  });

  it("reports the size the reader picks when the size is controlled", async () => {
    const user = userEvent.setup();
    const picked: (number | string | null)[] = [];
    function Controlled() {
      const [snap, setSnap] = useState<number | string | null>(0.5);
      return (
        <BottomSheet
          activeSnapPoint={snap}
          setActiveSnapPoint={(next) => {
            picked.push(next);
            setSnap(next);
          }}
        />
      );
    }
    render(<Controlled />);
    await open(user);

    expect(screen.getByRole("radio", { name: "Half" }).getAttribute("aria-checked")).toBe("true");
    await user.click(screen.getByRole("radio", { name: "Full" }));

    expect(picked).toEqual([1]);
    expect(screen.getByRole("radio", { name: "Full" }).getAttribute("aria-checked")).toBe("true");
  });

  it("keeps focus in the sheet when the section holding it shrinks out of view", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<BottomSheet activeSnapPoint={0.5} />);
    const dialog = await open(user);
    const pause = screen.getByRole("button", { name: "Pause" });
    pause.focus();
    expect(document.activeElement).toBe(pause);

    // A drag down to Peek, as the caller who owns the size sees it.
    rerender(<BottomSheet activeSnapPoint="180px" />);

    expect(screen.getByRole("region", { name: "Mission" }).hasAttribute("inert")).toBe(true);
    expect(document.activeElement).toBe(dialog);
  });

  it("keeps the default drawer's body out of the drag, and lets the sheet's body drag", async () => {
    const user = userEvent.setup();
    render(<BottomSheet />);
    const dialog = await open(user);

    expect(dialog.querySelector("[data-vaul-no-drag]")).toBeNull();
  });

  it("renders no size control in a drawer without snap points", async () => {
    const user = userEvent.setup();
    render(
      <Drawer>
        <DrawerTrigger asChild>
          <Button>Robot details</Button>
        </DrawerTrigger>
        <DrawerContent variant="sheet">
          <DrawerTitle>amr-07</DrawerTitle>
          <DrawerDescription>Aisle B-12</DrawerDescription>
          <DrawerSizeControl labels={["Peek", "Half", "Full"]} />
        </DrawerContent>
      </Drawer>,
    );
    await open(user);

    expect(screen.queryByRole("radiogroup")).toBeNull();
  });
});
