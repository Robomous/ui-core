import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Combobox, ComboboxInput } from "../../src/components/combobox";
import { Command, CommandInput, CommandList } from "../../src/components/command";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "../../src/components/input-group";
import { NumberStepper, NumberStepperInput } from "../../src/components/number-stepper";
import { SearchInput } from "../../src/components/search-input";

describe("InputGroup variant", () => {
  it("is outlined unless asked, and says so on the group", () => {
    render(
      <>
        <InputGroup aria-label="Default">
          <InputGroupInput aria-label="A" />
        </InputGroup>
        <InputGroup aria-label="Outlined" variant="outline">
          <InputGroupInput aria-label="B" />
        </InputGroup>
        <InputGroup aria-label="Filled" variant="filled">
          <InputGroupInput aria-label="C" />
        </InputGroup>
      </>,
    );
    expect(screen.getByRole("group", { name: "Default" }).getAttribute("data-variant")).toBe(
      "outline",
    );
    expect(screen.getByRole("group", { name: "Outlined" }).getAttribute("data-variant")).toBe(
      "outline",
    );
    // Relleno stays, as an explicit opt-in.
    expect(screen.getByRole("group", { name: "Filled" }).getAttribute("data-variant")).toBe(
      "filled",
    );
  });

  it.each(["filled", "outline"] as const)(
    "behaves the same in the %s variant: the addon and the field focus the control, a button keeps its press",
    async (variant) => {
      const onClick = vi.fn();
      render(
        <InputGroup aria-label="Site" variant={variant}>
          <InputGroupAddon variant="segment">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput aria-label="Host" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton onClick={onClick}>Verify</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>,
      );
      const host = screen.getByRole("textbox", { name: "Host" });
      await userEvent.click(screen.getByText("https://"));
      expect(document.activeElement).toBe(host);
      await userEvent.tab({ shift: true });
      await userEvent.click(screen.getByRole("group", { name: "Site" }));
      expect(document.activeElement).toBe(host);
      await userEvent.click(screen.getByRole("button", { name: "Verify" }));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Verify" }));
    },
  );
});

/**
 * The text fields built on `InputGroup` are outlined, which is also its default since #278; the
 * `filled` compound field is an explicit opt-in.
 */
describe("the fields built on InputGroup", () => {
  const variantOf = (control: HTMLElement) =>
    control.closest("[role=group]")?.getAttribute("data-variant");

  it("SearchInput is outlined", () => {
    render(<SearchInput aria-label="Search" />);
    expect(variantOf(screen.getByRole("searchbox", { name: "Search" }))).toBe("outline");
  });

  it("NumberStepper is outlined", () => {
    render(
      <NumberStepper defaultValue={1}>
        <NumberStepperInput aria-label="Count" />
      </NumberStepper>,
    );
    expect(variantOf(screen.getByRole("textbox", { name: "Count" }))).toBe("outline");
  });

  it("the Combobox input is outlined", () => {
    render(
      <Combobox items={["a"]}>
        <ComboboxInput aria-label="Fruit" />
      </Combobox>,
    );
    expect(variantOf(screen.getByRole("combobox", { name: "Fruit" }))).toBe("outline");
  });

  it("the Command search field is outlined", () => {
    render(
      <Command>
        <CommandInput placeholder="Find" />
        <CommandList />
      </Command>,
    );
    expect(variantOf(screen.getByPlaceholderText("Find"))).toBe("outline");
  });
});
