import { useState, type FormEvent } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Toggle } from "../../src/components/toggle";

describe("Toggle: controlled and uncontrolled", () => {
  it("reports each flip to onPressedChange with the new state, uncontrolled", async () => {
    const onPressedChange = vi.fn();
    render(<Toggle aria-label="Bold" onPressedChange={onPressedChange} />);
    const bold = screen.getByRole("button", { name: "Bold" });
    await userEvent.click(bold);
    await userEvent.click(bold);
    expect(onPressedChange.mock.calls).toEqual([[true], [false]]);
    expect(bold.getAttribute("aria-pressed")).toBe("false");
  });

  it("starts pressed with defaultPressed, and can still be released", async () => {
    render(<Toggle aria-label="Bold" defaultPressed />);
    const bold = screen.getByRole("button", { name: "Bold" });
    expect(bold.getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(bold);
    expect(bold.getAttribute("aria-pressed")).toBe("false");
  });

  it("shows the caller's pressed, and moves only when the caller says so", async () => {
    const onPressedChange = vi.fn();
    render(<Toggle aria-label="Bold" pressed={false} onPressedChange={onPressedChange} />);
    const bold = screen.getByRole("button", { name: "Bold" });
    await userEvent.click(bold);
    // The request is reported once, and the state stays where the caller left it.
    expect(onPressedChange).toHaveBeenCalledTimes(1);
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(bold.getAttribute("aria-pressed")).toBe("false");
  });

  it("follows a parent that owns the state", async () => {
    function Parent() {
      const [pressed, setPressed] = useState(false);
      return (
        <>
          <Toggle aria-label="Bold" pressed={pressed} onPressedChange={setPressed} />
          <button type="button" onClick={() => setPressed(true)}>
            Force on
          </button>
        </>
      );
    }
    render(<Parent />);
    const bold = screen.getByRole("button", { name: "Bold" });
    await userEvent.click(bold);
    expect(bold.getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(bold);
    expect(bold.getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(screen.getByRole("button", { name: "Force on" }));
    expect(bold.getAttribute("aria-pressed")).toBe("true");
  });

  it("flips from Enter as well as Space", async () => {
    const onPressedChange = vi.fn();
    render(<Toggle aria-label="Bold" onPressedChange={onPressedChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onPressedChange.mock.calls).toEqual([[true], [false]]);
  });

  it("does not flip, or report, while disabled", async () => {
    const onPressedChange = vi.fn();
    render(<Toggle aria-label="Bold" disabled onPressedChange={onPressedChange} />);
    const bold = screen.getByRole("button", { name: "Bold" });
    await userEvent.click(bold);
    expect(onPressedChange).not.toHaveBeenCalled();
    expect(bold.getAttribute("aria-pressed")).toBe("false");
  });

  it("never submits a form it sits in", async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Toggle aria-label="Bold" />
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Bold" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
