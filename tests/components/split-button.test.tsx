import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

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

describe("SplitButton: press", () => {
  function Deploy({ disabled }: { disabled?: boolean }) {
    return (
      <SplitButton label="Deploy" menuLabel="More deploy options" disabled={disabled}>
        <DropdownMenuItem>Deploy to preview</DropdownMenuItem>
      </SplitButton>
    );
  }
  const split = () => document.querySelector<HTMLElement>('[data-slot="split-button"]')!;

  afterEach(() => vi.useRealTimers());

  it("marks the split pressed from pointerdown on either half, and holds it for at least 110ms", () => {
    vi.useFakeTimers();
    render(<Deploy />);
    for (const name of ["Deploy", "More deploy options"]) {
      fireEvent.pointerDown(screen.getByRole("button", { name }), { button: 0 });
      expect(split().hasAttribute("data-pressed")).toBe(true);

      // Released at once: the press stays until the minimum has passed.
      fireEvent.pointerUp(window);
      act(() => void vi.advanceTimersByTime(100));
      expect(split().hasAttribute("data-pressed")).toBe(true);
      act(() => void vi.advanceTimersByTime(10));
      expect(split().hasAttribute("data-pressed")).toBe(false);
    }
  });

  it("clears at release, with no wait, when the press was already held past the minimum", () => {
    vi.useFakeTimers();
    render(<Deploy />);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Deploy" }), { button: 0 });
    act(() => void vi.advanceTimersByTime(500));
    fireEvent.pointerCancel(window);
    act(() => void vi.advanceTimersByTime(0));
    expect(split().hasAttribute("data-pressed")).toBe(false);
  });

  it("ignores a secondary button, a disabled split and a keyboard press", () => {
    const { rerender } = render(<Deploy />);
    const button = screen.getByRole("button", { name: "Deploy" });
    fireEvent.pointerDown(button, { button: 2 });
    expect(split().hasAttribute("data-pressed")).toBe(false);
    fireEvent.keyDown(button, { key: " " });
    expect(split().hasAttribute("data-pressed")).toBe(false);

    rerender(<Deploy disabled />);
    fireEvent.pointerDown(split(), { button: 0 });
    expect(split().hasAttribute("data-pressed")).toBe(false);
  });

  it("removes its listeners and timer on unmount", () => {
    vi.useFakeTimers();
    const remove = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<Deploy />);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Deploy" }), { button: 0 });
    fireEvent.pointerUp(window);
    unmount();
    expect(remove).toHaveBeenCalledWith("pointerup", expect.any(Function), true);
    expect(vi.getTimerCount()).toBe(0);
    remove.mockRestore();
  });
});
