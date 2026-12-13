import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { FormEvent } from "react";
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

describe("InputGroupButton", () => {
  it("never submits the form it sits in unless it is told to", async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <InputGroup>
          <InputGroupInput aria-label="Search" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton>Clear</InputGroupButton>
            <InputGroupButton type="submit">Go</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>,
    );
    const clear = screen.getByRole("button", { name: "Clear" });
    expect(clear.getAttribute("type")).toBe("button");
    await userEvent.click(clear);
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("is the xs size unless asked, and states its size in data", () => {
    render(
      <InputGroup>
        <InputGroupInput aria-label="Search" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton>Go</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    expect(screen.getByRole("button", { name: "Go" }).getAttribute("data-size")).toBe("xs");
  });

  it.each(["xs", "sm", "icon-xs", "icon-sm"] as const)(
    "takes the %s size and keeps its accessible name",
    (size) => {
      render(
        <InputGroup>
          <InputGroupInput aria-label="Search" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size={size} aria-label="Go">
              <svg aria-hidden="true" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>,
      );
      expect(screen.getByRole("button", { name: "Go" }).getAttribute("data-size")).toBe(size);
    },
  );

  it("is inert when disabled, and the input beside it stays usable", async () => {
    const onClick = vi.fn();
    render(
      <InputGroup>
        <InputGroupInput aria-label="Search" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton disabled onClick={onClick}>
            Go
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).not.toHaveBeenCalled();
    await userEvent.type(screen.getByRole("textbox", { name: "Search" }), "a");
    expect((screen.getByRole("textbox", { name: "Search" }) as HTMLInputElement).value).toBe("a");
  });
});

describe("InputGroupInput and InputGroupTextarea", () => {
  it("take typing, and report it to the caller, like the bare controls", async () => {
    const onInput = vi.fn();
    const onNote = vi.fn();
    render(
      <InputGroup>
        <InputGroupInput aria-label="Amount" onChange={onInput} />
        <InputGroupTextarea aria-label="Note" onChange={onNote} />
      </InputGroup>,
    );
    await userEvent.type(screen.getByRole("textbox", { name: "Amount" }), "12");
    await userEvent.type(screen.getByRole("textbox", { name: "Note" }), "ok");
    expect(onInput).toHaveBeenCalledTimes(2);
    expect(onNote).toHaveBeenCalledTimes(2);
  });

  it("carry the caller's aria-invalid and description to the control itself", () => {
    render(
      <>
        <InputGroup>
          <InputGroupInput aria-label="Amount" aria-invalid aria-describedby="why" />
        </InputGroup>
        <p id="why">Enter a number.</p>
      </>,
    );
    const input = screen.getByRole("textbox", { name: "Amount" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe("why");
  });

  it("are one tab stop each, with an addon text between them left out", async () => {
    render(
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Amount" />
      </InputGroup>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Amount" }));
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

describe("InputGroupAddon variant and InputGroup size", () => {
  it("focuses the control from a segment, as from a default addon", async () => {
    render(
      <InputGroup size="lg">
        <InputGroupInput aria-label="Payload" />
        <InputGroupAddon align="inline-end" variant="segment">
          <InputGroupText>kg</InputGroupText>
        </InputGroupAddon>
      </InputGroup>,
    );
    await userEvent.click(screen.getByText("kg"));
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Payload" }));
  });

  it("leaves a button inside a segment its own press", async () => {
    const onClick = vi.fn();
    render(
      <InputGroup>
        <InputGroupAddon variant="segment">
          <InputGroupButton onClick={onClick}>Max</InputGroupButton>
        </InputGroupAddon>
        <InputGroupInput aria-label="Amount" />
      </InputGroup>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Max" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Max" }));
  });

  it("defaults to the default variant and size, so a group looks as it did", () => {
    render(
      <InputGroup aria-label="Plain">
        <InputGroupAddon>
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Amount" />
      </InputGroup>,
    );
    expect(screen.getByRole("group", { name: "Plain" }).getAttribute("data-size")).toBe("default");
    const addon = screen.getByText("USD").closest("[data-slot=input-group-addon]");
    expect(addon?.getAttribute("data-variant")).toBe("default");
  });
});
