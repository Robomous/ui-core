/**
 * Tabs: `orientation` has to reach Radix, which owns `aria-orientation` and decides which arrow
 * keys move between triggers. Tested through the roles a screen reader announces and the keys a
 * reader presses, not through the `data-orientation` attribute the stylesheet reads.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { JSX } from "react";
import { describe, expect, it } from "vitest";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../src/components/tabs";

function tabs(orientation?: "horizontal" | "vertical"): JSX.Element {
  return (
    <Tabs defaultValue="a" orientation={orientation}>
      <TabsList aria-label="Sections">
        <TabsTrigger value="a">Alpha</TabsTrigger>
        <TabsTrigger value="b">Bravo</TabsTrigger>
        <TabsTrigger value="c">Charlie</TabsTrigger>
      </TabsList>
      <TabsContent value="a">One</TabsContent>
      <TabsContent value="b">Two</TabsContent>
      <TabsContent value="c">Three</TabsContent>
    </Tabs>
  );
}

const tab = (name: string) => screen.getByRole("tab", { name });

describe("Tabs orientation", () => {
  it("announces a horizontal list by default", () => {
    render(tabs());
    expect(screen.getByRole("tablist", { name: "Sections" }).getAttribute("aria-orientation")).toBe(
      "horizontal",
    );
  });

  it("announces a vertical list", () => {
    render(tabs("vertical"));
    expect(screen.getByRole("tablist", { name: "Sections" }).getAttribute("aria-orientation")).toBe(
      "vertical",
    );
  });

  it("moves with ArrowRight and ArrowLeft in a horizontal list, and ignores Up and Down", async () => {
    const user = userEvent.setup();
    render(tabs("horizontal"));
    tab("Alpha").focus();

    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(tab("Alpha"));
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(tab("Alpha"));

    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(tab("Bravo"));
    expect(tab("Bravo").getAttribute("aria-selected")).toBe("true");
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(tab("Alpha"));
  });

  it("moves with ArrowDown and ArrowUp in a vertical list, and ignores Left and Right", async () => {
    const user = userEvent.setup();
    render(tabs("vertical"));
    tab("Alpha").focus();

    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(tab("Alpha"));
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(tab("Alpha"));

    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(tab("Bravo"));
    expect(tab("Bravo").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("Two");
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(tab("Charlie"));
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(tab("Bravo"));
  });
});
