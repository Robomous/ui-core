import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DropdownMenuItem } from "../../src/components/dropdown-menu";
import { SplitButton } from "../../src/components/split-button";

describe("SplitButton: disabled", () => {
  function Deploy({ disabled, onClick }: { disabled?: boolean; onClick?: () => void }) {
    return (
      <SplitButton
        label="Deploy"
        menuLabel="More deploy options"
        disabled={disabled}
        onClick={onClick}
      >
        <DropdownMenuItem>Deploy to preview</DropdownMenuItem>
      </SplitButton>
    );
  }

  it("disables the action and the menu trigger together", () => {
    render(<Deploy disabled />);
    expect(screen.getByRole("button", { name: "Deploy" })).toHaveProperty("disabled", true);
    expect(screen.getByRole("button", { name: "More deploy options" })).toHaveProperty(
      "disabled",
      true,
    );
  });

  it("runs nothing and opens nothing when pressed", async () => {
    const onClick = vi.fn();
    render(<Deploy disabled onClick={onClick} />);
    await userEvent.click(screen.getByRole("button", { name: "Deploy" }));
    await userEvent.click(screen.getByRole("button", { name: "More deploy options" }));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("leaves both buttons out of the tab order", async () => {
    render(
      <>
        <Deploy disabled />
        <button type="button">After</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
  });

  it("is two tab stops when enabled: the action, then the menu", async () => {
    render(<Deploy />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Deploy" }));
    await userEvent.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "More deploy options" }),
    );
  });
});

describe("SplitButton: menuAlign", () => {
  async function openMenu(menuAlign?: "start" | "end") {
    render(
      <SplitButton label="Deploy" menuLabel="More deploy options" menuAlign={menuAlign}>
        <DropdownMenuItem>Deploy to preview</DropdownMenuItem>
      </SplitButton>,
    );
    await userEvent.click(screen.getByRole("button", { name: "More deploy options" }));
    return screen.findByRole("menu");
  }

  it("aligns the menu with the start of the trigger unless asked", async () => {
    expect((await openMenu()).getAttribute("data-align")).toBe("start");
  });

  it("aligns the menu with the end of the trigger when the button sits at the edge", async () => {
    expect((await openMenu("end")).getAttribute("data-align")).toBe("end");
  });

  it("opens the same items either way, from the keyboard", async () => {
    render(
      <SplitButton label="Deploy" menuLabel="More deploy options" menuAlign="end">
        <DropdownMenuItem>Deploy to preview</DropdownMenuItem>
      </SplitButton>,
    );
    screen.getByRole("button", { name: "More deploy options" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(await screen.findByRole("menuitem", { name: "Deploy to preview" })).toBeTruthy();
  });
});
