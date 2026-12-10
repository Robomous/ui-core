import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "../../src/components/input-group";

describe("InputGroupAddon", () => {
  it("focuses the input when its text is clicked", async () => {
    render(
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Domain" />
      </InputGroup>,
    );
    await userEvent.click(screen.getByText("https://"));
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Domain" }));
  });

  it("focuses a textarea, not only an input, from a block addon", async () => {
    render(
      <InputGroup>
        <InputGroupAddon align="block-start">
          <InputGroupText>Comment</InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea aria-label="Comment body" />
      </InputGroup>,
    );
    await userEvent.click(screen.getByText("Comment"));
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Comment body" }));
  });

  it("runs a caller's onClick and still focuses the control", async () => {
    const onClick = vi.fn();
    render(
      <InputGroup>
        <InputGroupAddon onClick={onClick}>
          <InputGroupText>kg</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Weight" />
      </InputGroup>,
    );
    await userEvent.click(screen.getByText("kg"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Weight" }));
  });

  it("leaves focus alone when the caller's onClick calls preventDefault", async () => {
    render(
      <InputGroup>
        <InputGroupAddon onClick={(event) => event.preventDefault()}>
          <InputGroupText>kg</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Weight" />
      </InputGroup>,
    );
    await userEvent.click(screen.getByText("kg"));
    expect(document.activeElement).not.toBe(screen.getByRole("textbox", { name: "Weight" }));
  });

  it("does not steal focus from a button inside the addon", async () => {
    const onPress = vi.fn();
    render(
      <InputGroup>
        <InputGroupInput aria-label="Search" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton onClick={onPress}>Go</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Go" }));
  });
});

describe("InputGroup anatomy", () => {
  it("gives every part a data-slot", () => {
    render(
      <InputGroup aria-label="Price">
        <InputGroupAddon>
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Amount" />
        <InputGroupTextarea aria-label="Note" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton>Add</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    expect(screen.getByRole("group", { name: "Price" }).getAttribute("data-slot")).toBe(
      "input-group",
    );
    expect(screen.getByText("USD").getAttribute("data-slot")).toBe("input-group-text");
    expect(screen.getByRole("textbox", { name: "Amount" }).getAttribute("data-slot")).toBe(
      "input-group-control",
    );
    expect(screen.getByRole("textbox", { name: "Note" }).getAttribute("data-slot")).toBe(
      "input-group-control",
    );
    expect(screen.getByRole("button", { name: "Add" }).getAttribute("data-slot")).toBe("button");
    expect(screen.getByText("USD").closest("[data-slot=input-group-addon]")).not.toBeNull();
  });
});
