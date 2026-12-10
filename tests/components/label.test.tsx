/**
 * Label's association and click behaviour. How a label dims beside a disabled control is a
 * stylesheet matter and is held in a real browser, in `tests/browser/label.spec.ts`.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Checkbox } from "../../src/components/checkbox";
import { Input } from "../../src/components/input";
import { Label } from "../../src/components/label";

describe("Label", () => {
  it("is a <label>, and names the control its htmlFor points at", () => {
    render(
      <>
        <Label htmlFor="email">Email</Label>
        <Input id="email" />
      </>,
    );
    expect(screen.getByText("Email").tagName).toBe("LABEL");
    expect(screen.getByText("Email").getAttribute("data-slot")).toBe("label");
    expect(screen.getByRole("textbox", { name: "Email" })).toBeTruthy();
  });

  it("moves focus to its control when it is clicked", async () => {
    render(
      <>
        <Label htmlFor="email">Email</Label>
        <Input id="email" />
      </>,
    );
    await userEvent.click(screen.getByText("Email"));
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Email" }));
  });

  it("names, and toggles, a checkbox it wraps", async () => {
    const onCheckedChange = vi.fn();
    render(
      <Label>
        <Checkbox onCheckedChange={onCheckedChange} />
        Send me updates
      </Label>,
    );
    const checkbox = screen.getByRole("checkbox", { name: "Send me updates" });
    await userEvent.click(screen.getByText("Send me updates"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(checkbox.getAttribute("aria-checked")).toBe("true");
  });

  it("does nothing for a disabled control, so the dimmed label is also inert", async () => {
    const onChange = vi.fn();
    render(
      <>
        <Label htmlFor="email">Email</Label>
        <Input id="email" disabled onChange={onChange} />
      </>,
    );
    await userEvent.click(screen.getByText("Email"));
    expect(document.activeElement).not.toBe(screen.getByRole("textbox", { name: "Email" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("passes the caller's own handlers and props through", async () => {
    const onClick = vi.fn();
    render(
      <Label htmlFor="email" onClick={onClick} data-testid="label">
        Email
      </Label>,
    );
    await userEvent.click(screen.getByTestId("label"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
