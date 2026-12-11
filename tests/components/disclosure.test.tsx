/**
 * Accordion and Collapsible: a disclosure is a button whose `aria-expanded` has to agree with
 * whether its region is actually in the page. Tested by that agreement and by the keyboard, never
 * by class string.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { JSX } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../src/components/accordion";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../src/components/collapsible";

describe("Accordion", () => {
  function accordion(): JSX.Element {
    return (
      <Accordion type="single" collapsible>
        <AccordionItem value="general">
          <AccordionTrigger>General</AccordionTrigger>
          <AccordionContent>Project name and description.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="labels">
          <AccordionTrigger>Labels</AccordionTrigger>
          <AccordionContent>Classes and their colours.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="export">
          <AccordionTrigger>Export</AccordionTrigger>
          <AccordionContent>Formats and splits.</AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  }

  it("renders each trigger as a button inside a heading, collapsed", () => {
    render(accordion());
    const trigger = screen.getByRole("button", { name: "General" });
    expect(trigger.getAttribute("type")).toBe("button");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.closest("h3")).not.toBeNull();
    expect(screen.queryByText("Project name and description.")).toBeNull();
  });

  it("keeps the heading at level 3 unless headingLevel says otherwise", () => {
    render(accordion());
    expect(screen.getByRole("heading", { name: "General", level: 3 })).not.toBeNull();
  });

  it("puts the trigger in a heading of the level the caller picks", async () => {
    const user = userEvent.setup();
    render(
      <Accordion type="single" collapsible>
        <AccordionItem value="general">
          <AccordionTrigger headingLevel={4}>General</AccordionTrigger>
          <AccordionContent>Project name and description.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="labels">
          <AccordionTrigger headingLevel={2}>Labels</AccordionTrigger>
          <AccordionContent>Classes and their colours.</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    const general = screen.getByRole("heading", { name: "General" });
    expect(general.tagName).toBe("H4");
    expect(screen.getByRole("heading", { name: "Labels", level: 2 })).not.toBeNull();
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
    expect(general.getAttribute("data-slot")).toBe("accordion-header");

    // The heading changes nothing about the disclosure it wraps.
    const trigger = screen.getByRole("button", { name: "General" });
    expect(trigger.closest("h4")).toBe(general);
    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(general.getAttribute("data-state")).toBe("open");
  });

  it("opens one region at a time, labelled by its trigger, and can close it again", async () => {
    const user = userEvent.setup();
    render(accordion());
    const general = screen.getByRole("button", { name: "General" });
    const labels = screen.getByRole("button", { name: "Labels" });

    await user.click(general);
    expect(general.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("region", { name: "General" }).textContent).toContain(
      "Project name and description.",
    );

    await user.click(labels);
    expect(labels.getAttribute("aria-expanded")).toBe("true");
    expect(general.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("Project name and description.")).toBeNull();

    await user.click(labels);
    expect(labels.getAttribute("aria-expanded")).toBe("false");
  });

  it("moves between triggers with the arrow keys, Home and End", async () => {
    const user = userEvent.setup();
    render(accordion());
    screen.getByRole("button", { name: "General" }).focus();

    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Labels" }));
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Export" }));
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "General" }));

    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "General" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
  });
});

describe("Collapsible", () => {
  const inertWhileClosed = (text: string) => screen.getByText(text).closest("[inert]");

  it("ties its trigger to its content and toggles the content in and out of reach", async () => {
    const user = userEvent.setup();
    render(
      <Collapsible>
        <CollapsibleTrigger>Advanced filters</CollapsibleTrigger>
        <CollapsibleContent>Only unlabelled assets</CollapsibleContent>
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: "Advanced filters" });
    expect(trigger.getAttribute("type")).toBe("button");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    // Mounted so it can animate, but out of the tab order and the accessibility tree.
    expect(inertWhileClosed("Only unlabelled assets")).not.toBeNull();

    await user.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(inertWhileClosed("Only unlabelled assets")).toBeNull();
    const region = screen
      .getByText("Only unlabelled assets")
      .closest('[data-slot="collapsible-content"]')!;
    expect(trigger.getAttribute("aria-controls")).toBe(region.id);

    await user.keyboard("{Enter}");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(inertWhileClosed("Only unlabelled assets")).not.toBeNull();
  });

  it("starts open with defaultOpen and reports every change", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Collapsible defaultOpen onOpenChange={onOpenChange}>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>Body</CollapsibleContent>
      </Collapsible>,
    );
    expect(inertWhileClosed("Body")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Details" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(inertWhileClosed("Body")).not.toBeNull();
  });

  it("is driven by `open` and asks for changes without applying them itself", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Collapsible open={false} onOpenChange={onOpenChange}>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>Body</CollapsibleContent>
      </Collapsible>,
    );
    await user.click(screen.getByRole("button", { name: "Details" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(inertWhileClosed("Body")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Details" }).getAttribute("aria-expanded")).toBe(
      "false",
    );

    rerender(
      <Collapsible open onOpenChange={onOpenChange}>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>Body</CollapsibleContent>
      </Collapsible>,
    );
    expect(inertWhileClosed("Body")).toBeNull();
    expect(screen.getByRole("button", { name: "Details" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
  });

  it("puts className on the element that holds the children", () => {
    render(
      <Collapsible defaultOpen>
        <CollapsibleContent className="flex flex-col gap-2">
          <span>One</span>
          <span>Two</span>
        </CollapsibleContent>
      </Collapsible>,
    );
    const body = screen.getByText("One").parentElement!;
    expect(body.getAttribute("data-slot")).toBe("collapsible-content-body");
    expect(body.classList.contains("flex")).toBe(true);
    expect(body.contains(screen.getByText("Two"))).toBe(true);
  });
});
