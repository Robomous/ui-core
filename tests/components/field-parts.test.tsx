/**
 * The grouping parts of Field: FieldSet and FieldLegend name a group of controls, FieldSeparator
 * divides sections, FieldTitle is a heading-like line inside a field that is not a label.
 * `field.test.tsx` holds the wiring a call site writes (`htmlFor`, `aria-describedby`).
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { Checkbox } from "../../src/components/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "../../src/components/field";
import { Input } from "../../src/components/input";

describe("FieldSet and FieldLegend", () => {
  it("is a group named by its legend, so a screen reader announces it on entering", () => {
    render(
      <FieldSet>
        <FieldLegend>Notifications</FieldLegend>
        <Field>
          <Input aria-label="Email" />
        </Field>
      </FieldSet>,
    );
    const group = screen.getByRole("group", { name: "Notifications" });
    expect(group.tagName).toBe("FIELDSET");
    expect(group.getAttribute("data-slot")).toBe("field-set");
    expect(screen.getByText("Notifications").tagName).toBe("LEGEND");
  });

  it("names each of several sets by its own legend", () => {
    render(
      <>
        <FieldSet>
          <FieldLegend>Billing</FieldLegend>
        </FieldSet>
        <FieldSet>
          <FieldLegend>Shipping</FieldLegend>
        </FieldSet>
      </>,
    );
    expect(screen.getByRole("group", { name: "Billing" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Shipping" })).toBeTruthy();
  });

  it("disables every control inside it with the native disabled attribute", async () => {
    render(
      <FieldSet disabled>
        <FieldLegend>Account</FieldLegend>
        <Input aria-label="Email" defaultValue="" />
      </FieldSet>,
    );
    expect(screen.getByRole("group", { name: "Account" })).toHaveProperty("disabled", true);
    const input = screen.getByRole("textbox", { name: "Email" }) as HTMLInputElement;
    // jsdom applies the fieldset rule to what matches :disabled, which is what a browser does.
    expect(input.matches(":disabled")).toBe(true);
    await userEvent.type(input, "x");
    expect(input.value).toBe("");
  });

  it("states the legend's variant in data, legend by default and label when asked", () => {
    render(
      <>
        <FieldSet>
          <FieldLegend>As a legend</FieldLegend>
        </FieldSet>
        <FieldSet>
          <FieldLegend variant="label">As a label</FieldLegend>
        </FieldSet>
      </>,
    );
    expect(screen.getByText("As a legend").getAttribute("data-variant")).toBe("legend");
    expect(screen.getByText("As a label").getAttribute("data-variant")).toBe("label");
    // Either variant is the same element for assistive technology.
    expect(screen.getByRole("group", { name: "As a legend" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "As a label" })).toBeTruthy();
  });

  it("holds a group of checkboxes that are each named by their own label", async () => {
    render(
      <FieldSet>
        <FieldLegend variant="label">Channels</FieldLegend>
        <Field orientation="horizontal">
          <Checkbox id="ch-email" />
          <FieldLabel htmlFor="ch-email">Email</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox id="ch-sms" />
          <FieldLabel htmlFor="ch-sms">SMS</FieldLabel>
        </Field>
      </FieldSet>,
    );
    const group = screen.getByRole("group", { name: "Channels" });
    await userEvent.click(screen.getByRole("checkbox", { name: "SMS" }));
    expect(screen.getByRole("checkbox", { name: "SMS" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("checkbox", { name: "Email" }).getAttribute("aria-checked")).toBe(
      "false",
    );
    expect(group.contains(screen.getByRole("checkbox", { name: "SMS" }))).toBe(true);
  });
});

describe("FieldSeparator", () => {
  it("is a purely visual rule: it adds no separator to the accessibility tree", () => {
    render(
      <FieldSet>
        <Input aria-label="Email" />
        <FieldSeparator />
        <Input aria-label="Phone" />
      </FieldSet>,
    );
    expect(screen.queryByRole("separator")).toBeNull();
    expect(screen.getAllByRole("textbox")).toHaveLength(2);
    expect(
      document.querySelector("[data-slot=field-separator]")?.getAttribute("data-content"),
    ).toBe("false");
  });

  it("shows its text between two rules, and the text is read", () => {
    render(
      <FieldSet>
        <Input aria-label="Email" />
        <FieldSeparator>Or continue with</FieldSeparator>
        <Input aria-label="Phone" />
      </FieldSet>,
    );
    const text = screen.getByText("Or continue with");
    expect(text.getAttribute("data-slot")).toBe("field-separator-content");
    const separator = text.closest("[data-slot=field-separator]");
    expect(separator?.getAttribute("data-content")).toBe("true");
    // A rule either side of the text.
    expect(separator?.querySelectorAll("[data-slot=separator]")).toHaveLength(2);
  });
});

describe("FieldTitle", () => {
  it("is a line of text in a field, not a label: it names nothing and is not a form label", () => {
    render(
      <Field>
        <FieldTitle>Two-factor authentication</FieldTitle>
        <FieldDescription>Adds a second step at sign-in.</FieldDescription>
        <Input aria-label="Code" />
      </Field>,
    );
    const title = screen.getByText("Two-factor authentication");
    expect(title.tagName).toBe("DIV");
    expect(title.closest("label")).toBeNull();
    // The control keeps the name its own wiring gave it; the title does not leak into it.
    expect(screen.getByRole("textbox", { name: "Code" })).toBeTruthy();
  });

  it("can title a control that FieldContent labels, for a switch or checkbox row", () => {
    render(
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle>Share usage data</FieldTitle>
          <FieldDescription>Helps us fix crashes.</FieldDescription>
        </FieldContent>
        <Checkbox aria-label="Share usage data" />
      </Field>,
    );
    expect(screen.getByText("Share usage data", { selector: "div" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Share usage data" })).toBeTruthy();
  });
});
