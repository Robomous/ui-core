import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Button } from "../../src/components/button";
import { Kbd } from "../../src/components/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../src/components/tooltip";

function Save({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  return (
    <TooltipProvider>
      <Tooltip onOpenChange={onOpenChange}>
        <TooltipTrigger asChild>
          <Button>Save</Button>
        </TooltipTrigger>
        <TooltipContent>Save your changes</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

describe("Tooltip", () => {
  it("stays out of the page until the trigger is hovered or focused", () => {
    render(<Save />);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("opens when the keyboard reaches the trigger, and describes it", async () => {
    const user = userEvent.setup();
    render(<Save />);
    await user.tab();
    const save = screen.getByRole("button", { name: "Save" });
    expect(document.activeElement).toBe(save);
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip.textContent).toBe("Save your changes");
    // The trigger keeps its own name; the tooltip is its description, not a replacement.
    expect(save.getAttribute("aria-describedby")).toBe(
      document.querySelector("[data-slot=tooltip-content]")?.id,
    );
  });

  it("opens on hover and closes when the pointer leaves", async () => {
    const user = userEvent.setup();
    render(<Save />);
    const save = screen.getByRole("button", { name: "Save" });
    await user.hover(save);
    expect(await screen.findByRole("tooltip")).toBeTruthy();
    // Radix closes a hoverable tooltip from the pointer's next move off both surfaces.
    await user.unhover(save);
    await user.pointer({ target: document.body, coords: { clientX: 500, clientY: 500 } });
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("closes on Escape and leaves focus on the trigger", async () => {
    const user = userEvent.setup();
    render(<Save />);
    await user.tab();
    await screen.findByRole("tooltip");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Save" }));
  });

  it("reports each open and close once", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Save onOpenChange={onOpenChange} />);
    await user.tab();
    await screen.findByRole("tooltip");
    await user.keyboard("{Escape}");
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("is held open or shut by the caller when controlled", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <TooltipProvider>
        <Tooltip open={false}>
          <TooltipTrigger asChild>
            <Button>Save</Button>
          </TooltipTrigger>
          <TooltipContent>Save your changes</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.hover(screen.getByRole("button", { name: "Save" }));
    expect(screen.queryByRole("tooltip")).toBeNull();

    rerender(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger asChild>
            <Button>Save</Button>
          </TooltipTrigger>
          <TooltipContent>Save your changes</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    expect(screen.getByRole("tooltip").textContent).toBe("Save your changes");
  });

  it("can carry a keyboard shortcut next to its text", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button>Save</Button>
          </TooltipTrigger>
          <TooltipContent>
            Save <Kbd>S</Kbd>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.tab();
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip.textContent).toContain("Save");
    expect(tooltip.querySelector("kbd")?.textContent).toBe("S");
  });

  it("does not take the click: the trigger still does its own work", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button onClick={onClick}>Save</Button>
          </TooltipTrigger>
          <TooltipContent>Save your changes</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
