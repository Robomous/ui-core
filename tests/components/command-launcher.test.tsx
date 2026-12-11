/**
 * The launcher parts of Command (#227): the one highlight that moves behind the selected row, the
 * footer that lists the palette's keys, the skeleton a load draws, and a palette dialog that opens
 * and closes with no animation.
 *
 * jsdom lays nothing out and runs no transition, so what is asserted is what decides the motion:
 * whether the highlight is told to glide (`data-glide`) after each kind of input, and that it is
 * hidden from assistive technology. Where it lands is measured in tests/browser/command-palette.spec.ts.
 */

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { JSX } from "react";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandHighlight,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
} from "../../src/components/command";

function Palette({ loading = false }: { loading?: boolean }): JSX.Element {
  return (
    <Command loadingLabel="Searching records">
      <CommandInput placeholder="Search" />
      <CommandList aria-label="Results">
        <CommandHighlight />
        <CommandEmpty>Nothing matches.</CommandEmpty>
        <CommandGroup heading="Actions">
          <CommandItem value="deploy">Deploy flow</CommandItem>
          <CommandItem value="pause">Pause robot</CommandItem>
          <CommandItem value="resume">Resume robot</CommandItem>
        </CommandGroup>
        {loading && (
          <CommandLoading variant="skeleton" rows={4} label="Searching records">
            Records
          </CommandLoading>
        )}
      </CommandList>
      <CommandFooter selectLabel="Open">
        <span>Toggle</span>
      </CommandFooter>
    </Command>
  );
}

const highlight = () => document.querySelector<HTMLElement>("[data-slot=command-highlight]")!;

describe("CommandHighlight", () => {
  it("is decoration: hidden from assistive technology, while the row says it is selected", () => {
    render(<Palette />);
    expect(highlight().getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByRole("option", { name: "Deploy flow" }).getAttribute("aria-selected")).toBe(
      "true",
    );
    expect(highlight().hidden).toBe(false);
  });

  it("glides after an arrow key, and moves at once after typing", async () => {
    const user = userEvent.setup();
    render(<Palette />);
    await user.click(screen.getByPlaceholderText("Search"));

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: "Pause robot" }).getAttribute("aria-selected")).toBe(
      "true",
    );
    expect(highlight().hasAttribute("data-glide")).toBe(true);

    await user.keyboard("res");
    await waitFor(() =>
      expect(
        screen.getByRole("option", { name: "Resume robot" }).getAttribute("aria-selected"),
      ).toBe("true"),
    );
    expect(highlight().hasAttribute("data-glide")).toBe(false);
  });

  it("moves at once when the pointer picks the row", async () => {
    const user = userEvent.setup();
    render(<Palette />);
    await user.click(screen.getByPlaceholderText("Search"));
    await user.keyboard("{ArrowDown}");
    expect(highlight().hasAttribute("data-glide")).toBe(true);

    await user.hover(screen.getByRole("option", { name: "Resume robot" }));
    expect(screen.getByRole("option", { name: "Resume robot" }).getAttribute("aria-selected")).toBe(
      "true",
    );
    expect(highlight().hasAttribute("data-glide")).toBe(false);
  });

  it("hides when nothing is selected because nothing matches", async () => {
    const user = userEvent.setup();
    render(<Palette />);
    await user.click(screen.getByPlaceholderText("Search"));
    await user.keyboard("zzz");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(highlight().hidden).toBe(true);
  });
});

describe("CommandFooter", () => {
  it("lists the arrows, Enter and Escape with their words, then the caller's own", () => {
    render(<Palette />);
    const footer = document.querySelector<HTMLElement>("[data-slot=command-footer]")!;
    expect(footer.textContent).toBe("↑↓Navigate↵OpenescCloseToggle");
  });

  it("leaves Escape out when there is nothing for it to close", () => {
    render(
      <Command>
        <CommandList />
        <CommandFooter closeLabel={null} />
      </Command>,
    );
    const footer = document.querySelector<HTMLElement>("[data-slot=command-footer]")!;
    expect(footer.textContent).toBe("↑↓Navigate↵Select");
  });
});

describe("CommandLoading, skeleton", () => {
  it("draws placeholder rows under a named progressbar, and the status says results are coming", async () => {
    render(<Palette loading />);
    expect(screen.getByRole("progressbar", { name: "Searching records" })).toBeTruthy();
    expect(document.querySelectorAll("[data-slot=command-loading-row]")).toHaveLength(4);
    // The rows and the heading are shapes, not content: cmdk hides them from assistive technology.
    expect(screen.queryByText("Records")?.closest("[aria-hidden=true]")).not.toBeNull();
    await waitFor(
      () =>
        expect(document.querySelector("[data-slot=command-status]")?.textContent).toBe(
          "Searching records",
        ),
      { timeout: 2000 },
    );
  });
});

/**
 * jsdom runs no animation, so the fixture gives one to any surface that still carries an
 * exit-animation utility, as Tailwind would compile it; the first test shows it bites.
 */
const EXIT_ANIMATIONS = `
  [data-state="closed"][class*="data-closed:animate-out"] {
    animation-name: exit;
    animation-duration: 150ms;
  }
`;
const frozenGetComputedStyle = window.getComputedStyle.bind(window);
function liveGetComputedStyle(element: Element, pseudo?: string | null): CSSStyleDeclaration {
  return new Proxy(frozenGetComputedStyle(element, pseudo), {
    get(_target, property) {
      const fresh = frozenGetComputedStyle(element, pseudo);
      const value = Reflect.get(fresh, property);
      return typeof value === "function" ? value.bind(fresh) : value;
    },
  });
}

describe("CommandDialog animated", () => {
  let sheet: HTMLStyleElement;
  beforeAll(() => {
    window.getComputedStyle = liveGetComputedStyle;
    sheet = document.createElement("style");
    sheet.textContent = EXIT_ANIMATIONS;
    document.head.append(sheet);
  });
  afterAll(() => {
    sheet.remove();
    window.getComputedStyle = frozenGetComputedStyle;
  });

  function Toggled({ animated }: { animated?: boolean }) {
    return (
      <CommandDialog defaultOpen animated={animated} title="Command palette">
        <Command>
          <CommandInput aria-label="Search" />
          <CommandList>
            <CommandItem value="deploy">Deploy flow</CommandItem>
          </CommandList>
        </Command>
      </CommandDialog>
    );
  }

  it("the harness models an exit animation: an animated palette stays mounted while it leaves", async () => {
    const user = userEvent.setup();
    render(<Toggled />);
    await screen.findByRole("dialog", { name: "Command palette" });
    await user.keyboard("{Escape}");
    expect(document.querySelector("[data-slot=dialog-content]")?.getAttribute("data-state")).toBe(
      "closed",
    );
    expect(document.querySelector("[data-slot=dialog-overlay]")).not.toBeNull();
  });

  it("with animated={false}, the palette and its scrim leave on the frame it is closed", async () => {
    const user = userEvent.setup();
    render(<Toggled animated={false} />);
    await screen.findByRole("dialog", { name: "Command palette" });
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.querySelector("[data-slot=dialog-content]")).toBeNull();
    expect(document.querySelector("[data-slot=dialog-overlay]")).toBeNull();
  });
});
