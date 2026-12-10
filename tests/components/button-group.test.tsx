import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Button } from "../../src/components/button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "../../src/components/button-group";

describe("ButtonGroup orientation", () => {
  it("is horizontal unless asked, and says so in data rather than in a class", () => {
    render(
      <ButtonGroup aria-label="Actions">
        <Button>Copy</Button>
        <Button>Paste</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("group", { name: "Actions" }).getAttribute("data-orientation")).toBe(
      "horizontal",
    );
  });

  it("states a vertical orientation, and is still one named group", () => {
    render(
      <ButtonGroup orientation="vertical" aria-label="Zoom">
        <Button>In</Button>
        <Button>Out</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Zoom" });
    expect(group.getAttribute("data-orientation")).toBe("vertical");
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "In",
      "Out",
    ]);
  });

  it("keeps the reading order of its buttons in the DOM, whatever the orientation", () => {
    render(
      <ButtonGroup orientation="vertical" aria-label="Order">
        <Button>First</Button>
        <ButtonGroupText>Middle</ButtonGroupText>
        <Button>Last</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Order" });
    expect(Array.from(group.children).map((child) => child.textContent)).toEqual([
      "First",
      "Middle",
      "Last",
    ]);
  });
});

describe("ButtonGroupSeparator", () => {
  it("is a decorative rule: it separates the buttons for the eye and is not announced", () => {
    render(
      <ButtonGroup aria-label="Actions">
        <Button>Copy</Button>
        <ButtonGroupSeparator />
        <Button>Paste</Button>
      </ButtonGroup>,
    );
    // A decorative separator carries no role, so the group still reads as two buttons.
    expect(screen.queryByRole("separator")).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(2);
    const rule = document.querySelector("[data-slot=button-group-separator]");
    expect(rule).not.toBeNull();
    expect(rule?.getAttribute("data-orientation")).toBe("vertical");
  });

  it("runs the other way in a vertical group when asked", () => {
    render(
      <ButtonGroup orientation="vertical" aria-label="Zoom">
        <Button>In</Button>
        <ButtonGroupSeparator orientation="horizontal" />
        <Button>Out</Button>
      </ButtonGroup>,
    );
    expect(
      document
        .querySelector("[data-slot=button-group-separator]")
        ?.getAttribute("data-orientation"),
    ).toBe("horizontal");
  });

  it("is announced as a separator when the caller makes it meaningful", () => {
    render(
      <ButtonGroup aria-label="Actions">
        <Button>Copy</Button>
        <ButtonGroupSeparator decorative={false} />
        <Button>Paste</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("vertical");
  });
});
