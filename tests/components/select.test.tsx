/**
 * Select: where the list opens and how the choice is marked (#226). The list opens beside the
 * trigger, below and aligned to its start unless the call site picks a side, and never over it; the
 * placeholder is not an option; the chosen option is marked; and the list is gone on the frame it
 * is dismissed, so the next press lands.
 *
 * jsdom lays nothing out, so a side that would not fit is not tested here: the browser suite
 * (tests/browser/select-placement.spec.ts) measures where the list lands.
 */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { JSX } from "react";
import { describe, expect, it } from "vitest";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../src/components/select";

function Robot({
  side,
  align,
  position,
  defaultValue,
}: {
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  position?: "popper" | "item-aligned";
  defaultValue?: string;
}): JSX.Element {
  return (
    <Select defaultValue={defaultValue}>
      <SelectTrigger aria-label="Robot">
        <SelectValue placeholder="Choose a robot" />
      </SelectTrigger>
      <SelectContent side={side} align={align} position={position}>
        <SelectItem value="amr-07">AMR-07</SelectItem>
        <SelectItem value="amr-12">AMR-12</SelectItem>
        <SelectItem value="agv-05">AGV-05</SelectItem>
      </SelectContent>
    </Select>
  );
}

const content = () => document.querySelector("[data-slot=select-content]");

describe("Select placement", () => {
  it("opens below the trigger and aligned to its start by default", async () => {
    const user = userEvent.setup();
    render(<Robot />);
    await user.click(screen.getByRole("combobox", { name: "Robot" }));
    await screen.findByRole("listbox");
    // Radix's popper writes the side and alignment it placed the list on.
    await waitFor(() => expect(content()?.getAttribute("data-side")).toBe("bottom"));
    expect(content()?.getAttribute("data-align")).toBe("start");
  });

  it("opens on the side and alignment the call site picks", async () => {
    const user = userEvent.setup();
    render(<Robot side="right" align="end" />);
    await user.click(screen.getByRole("combobox", { name: "Robot" }));
    await screen.findByRole("listbox");
    await waitFor(() => expect(content()?.getAttribute("data-side")).toBe("right"));
    expect(content()?.getAttribute("data-align")).toBe("end");
  });

  it("still lays the list over the trigger when asked for item-aligned", async () => {
    const user = userEvent.setup();
    render(<Robot position="item-aligned" defaultValue="amr-12" />);
    await user.click(screen.getByRole("combobox", { name: "Robot" }));
    await screen.findByRole("listbox");
    // An item-aligned list is not a popper: it has no side.
    expect(content()?.hasAttribute("data-side")).toBe(false);
  });
});

describe("Select options", () => {
  it("never offers the placeholder as an option", async () => {
    const user = userEvent.setup();
    render(<Robot />);
    const trigger = screen.getByRole("combobox", { name: "Robot" });
    expect(trigger.textContent).toContain("Choose a robot");
    await user.click(trigger);
    const options = await screen.findAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual(["AMR-07", "AMR-12", "AGV-05"]);
  });

  it("marks the chosen option with aria-selected and a check", async () => {
    const user = userEvent.setup();
    render(<Robot defaultValue="amr-12" />);
    await user.click(screen.getByRole("combobox", { name: "Robot" }));
    const chosen = await screen.findByRole("option", { name: "AMR-12" });
    expect(chosen.getAttribute("aria-selected")).toBe("true");
    expect(chosen.querySelector("svg")).not.toBeNull();
    const other = screen.getByRole("option", { name: "AMR-07" });
    expect(other.getAttribute("aria-selected")).toBe("false");
    expect(other.querySelector("svg")).toBeNull();
  });

  it("picks with the keyboard and hands focus back to the trigger", async () => {
    const user = userEvent.setup();
    render(<Robot defaultValue="amr-07" />);
    const trigger = screen.getByRole("combobox", { name: "Robot" });
    trigger.focus();
    await user.keyboard("{Enter}");
    await waitFor(() =>
      expect(screen.getByRole("option", { name: "AMR-07" })).toBe(document.activeElement),
    );
    await user.keyboard("{ArrowDown}{Enter}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(trigger.textContent).toContain("AMR-12");
    expect(document.activeElement).toBe(trigger);
  });
});

describe("Select dismissal", () => {
  it("leaves on the frame it is dismissed, so the press that opens the next one lands", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Robot />
        <Select>
          <SelectTrigger aria-label="Zone">
            <SelectValue placeholder="Choose a zone" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="aisle-4">Aisle 4</SelectItem>
          </SelectContent>
        </Select>
      </>,
    );
    await user.click(screen.getByRole("combobox", { name: "Robot" }));
    await screen.findByRole("listbox");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(content()).toBeNull();

    await user.click(screen.getByRole("combobox", { name: "Zone" }));
    expect(await screen.findByRole("option", { name: "Aisle 4" })).toBeTruthy();
  });
});
