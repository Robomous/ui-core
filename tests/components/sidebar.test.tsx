/**
 * Sidebar: the shell state a product leans on. The trigger and the keyboard
 * shortcut toggle it, the state is exposed as `data-state` for styling and
 * persisted in a cookie, a controlled caller is told, an active item says so
 * in an attribute, and under the breakpoint the whole thing becomes a Sheet —
 * a labelled dialog — instead of a fixed panel.
 */

import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Sidebar,
  SidebarBrand,
  SidebarBrandTrigger,
  SidebarContent,
  SidebarEdgeTrigger,
  SidebarGroup,
  SidebarGroupAction,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "../../src/components/sidebar";

const DESKTOP = 1024;
const PHONE = 500;

afterEach(() => {
  window.innerWidth = DESKTOP;
  document.cookie = "sidebar_state=; max-age=0; path=/";
});

function Shell(props: React.ComponentProps<typeof SidebarProvider>) {
  return (
    <SidebarProvider {...props}>
      <Sidebar>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive>Inbox</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>Archive</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarTrigger />
    </SidebarProvider>
  );
}

const panel = () => document.querySelector('[data-slot="sidebar"]')!;
const trigger = () => screen.getByRole("button", { name: "Toggle Sidebar" });

describe("Sidebar", () => {
  it("refuses to render outside its provider, so a missing shell is a build error not a blank", () => {
    function Orphan() {
      useSidebar();
      return null;
    }
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<Orphan />)).toThrow(/within a SidebarProvider/);
    quiet.mockRestore();
  });

  it("toggles between expanded and collapsed from the trigger, and remembers it in a cookie", async () => {
    const user = userEvent.setup();
    render(<Shell />);
    expect(panel().getAttribute("data-state")).toBe("expanded");

    await user.click(trigger());
    expect(panel().getAttribute("data-state")).toBe("collapsed");
    expect(panel().getAttribute("data-collapsible")).toBe("offcanvas");
    expect(document.cookie).toContain("sidebar_state=false");

    await user.click(trigger());
    expect(panel().getAttribute("data-state")).toBe("expanded");
    expect(document.cookie).toContain("sidebar_state=true");
  });

  it("restores the stored state when no defaultOpen is given", () => {
    document.cookie = "sidebar_state=false; path=/";
    render(<Shell />);
    expect(panel().getAttribute("data-state")).toBe("collapsed");
  });

  it("lets an explicit defaultOpen win over the cookie", () => {
    document.cookie = "sidebar_state=false; path=/";
    render(<Shell defaultOpen />);
    expect(panel().getAttribute("data-state")).toBe("expanded");
  });

  it("neither reads nor writes the cookie when persist is off", async () => {
    const user = userEvent.setup();
    document.cookie = "sidebar_state=false; path=/";
    render(<Shell persist={false} />);
    expect(panel().getAttribute("data-state")).toBe("expanded");
    await user.click(trigger());
    await user.click(trigger());
    expect(document.cookie).toContain("sidebar_state=false");
  });

  it("can drop or change the keyboard shortcut", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Shell keyboardShortcut={false} />);
    await user.keyboard("{Control>}b{/Control}");
    expect(panel().getAttribute("data-state")).toBe("expanded");
    unmount();
    render(<Shell keyboardShortcut="j" />);
    await user.keyboard("{Control>}j{/Control}");
    expect(panel().getAttribute("data-state")).toBe("collapsed");
  });

  it("provides the tooltip provider a menu button's tooltip needs", async () => {
    const user = userEvent.setup();
    render(
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Datasets">Datasets</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>,
    );
    // Without a provider in the tree Radix throws on render; collapsed, the tooltip shows.
    await user.click(trigger());
    await user.hover(screen.getByRole("button", { name: "Datasets" }));
    expect(await screen.findByRole("tooltip")).toBeTruthy();
  });

  it("toggles from the keyboard shortcut", async () => {
    const user = userEvent.setup();
    render(<Shell />);
    await user.keyboard("{Control>}b{/Control}");
    expect(panel().getAttribute("data-state")).toBe("collapsed");
    await user.keyboard("{Meta>}b{/Meta}");
    expect(panel().getAttribute("data-state")).toBe("expanded");
  });

  it("tells a controlled caller instead of changing on its own", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Shell open onOpenChange={onOpenChange} />);
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    // Controlled: the caller did not update `open`, so the panel stays where it was.
    expect(panel().getAttribute("data-state")).toBe("expanded");
  });

  it("marks the active item in an attribute a style can key on", () => {
    render(<Shell />);
    // Both spellings are emitted: `data-active="true"` and `data-active="false"`.
    // Tailwind's built-in `data-active:` variant matches either — presence is
    // enough — so the `data-active:` styles in this component resolve through
    // shadcn's variant layer in src/theme/shadcn.css, which excludes "false".
    expect(screen.getByRole("button", { name: "Inbox" }).getAttribute("data-active")).toBe("true");
    expect(screen.getByRole("button", { name: "Archive" }).getAttribute("data-active")).toBe(
      "false",
    );
  });

  it("becomes a labelled Sheet under the breakpoint", async () => {
    const user = userEvent.setup();
    window.innerWidth = PHONE;
    render(<Shell />);
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(trigger());
    const sheet = await screen.findByRole("dialog", { name: "Sidebar" });
    expect(sheet.getAttribute("data-mobile")).toBe("true");
    expect(screen.getByRole("button", { name: "Inbox" })).toBeTruthy();
  });
  function WithTooltips() {
    return (
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Datasets">Datasets</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>
    );
  }

  it("closes the Sheet with one Escape, with no tooltip in the way", async () => {
    const user = userEvent.setup();
    window.innerWidth = PHONE;
    render(<WithTooltips />);
    await user.click(trigger());
    const sheet = await screen.findByRole("dialog", { name: "Sidebar" });
    // Focus lands on the first menu button; its tooltip would open and take the first Escape.
    await user.hover(screen.getByRole("button", { name: "Datasets" }));
    expect(screen.queryByRole("tooltip")).toBeNull();
    await user.keyboard("{Escape}");
    expect(sheet.isConnected).toBe(false);
  });

  it("shows no tooltip while the sidebar is expanded", async () => {
    const user = userEvent.setup();
    render(<WithTooltips />);
    await user.hover(screen.getByRole("button", { name: "Datasets" }));
    await user.tab();
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("shows a collapsed button's tooltip on keyboard focus and hides it again", async () => {
    const user = userEvent.setup();
    render(<WithTooltips />);
    await user.click(trigger());
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Datasets" }));
    expect(await screen.findByRole("tooltip")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

describe("Sidebar: forms, announced state, shortcut and events (#101)", () => {
  it("renders its raw buttons as type=button, so inside a form none of them submits it", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <SidebarProvider>
          <Sidebar collapsible="icon">
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupAction>Add group</SidebarGroupAction>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton>Inbox</SidebarMenuButton>
                    <SidebarMenuAction>More</SidebarMenuAction>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
            <SidebarRail />
          </Sidebar>
        </SidebarProvider>
      </form>,
    );
    for (const name of ["Add group", "Inbox", "More"]) {
      const button = screen.getByRole("button", { name });
      expect(button.getAttribute("type")).toBe("button");
      await user.click(button);
    }
    // The rail is named "Toggle Sidebar"; clicking it toggles, it does not submit.
    const rail = screen.getByRole("button", { name: "Toggle Sidebar" });
    expect(rail.getAttribute("type")).toBe("button");
    await user.click(rail);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("leaves the element alone with asChild, so a link has no type and says which page it is", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive>
                <a href="/inbox">Inbox</a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </Sidebar>
      </SidebarProvider>,
    );
    const link = screen.getByRole("link", { name: "Inbox" });
    expect(link.hasAttribute("type")).toBe(false);
    expect(link.getAttribute("aria-current")).toBe("page");
  });

  it("announces whether the sidebar is open on the trigger, and what it controls", async () => {
    const user = userEvent.setup();
    render(<Shell />);
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    const controlled = trigger().getAttribute("aria-controls")!;
    expect(controlled).toBeTruthy();
    expect(document.getElementById(controlled)).toBe(panel());

    await user.click(trigger());
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(trigger().getAttribute("aria-controls")).toBe(controlled);
  });

  it("announces the rail the same way", async () => {
    const user = userEvent.setup();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarRail />
        </Sidebar>
      </SidebarProvider>,
    );
    const rail = screen.getByRole("button", { name: "Toggle Sidebar" });
    expect(rail.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById(rail.getAttribute("aria-controls")!)).toBe(panel());
    await user.click(rail);
    expect(rail.getAttribute("aria-expanded")).toBe("false");
  });

  it("announces the Sheet's state on a phone, and points at it only while it exists", async () => {
    const user = userEvent.setup();
    window.innerWidth = PHONE;
    render(<Shell />);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(trigger().hasAttribute("aria-controls")).toBe(false);

    await user.click(trigger());
    const sheet = await screen.findByRole("dialog", { name: "Sidebar" });
    // The modal Sheet hides the rest of the page from a screen reader.
    const open = screen.getByRole("button", { name: "Toggle Sidebar", hidden: true });
    expect(open.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById(open.getAttribute("aria-controls")!)).toBe(sheet);
  });

  it("takes the names of the trigger, the rail and the phone's Sheet from props, for another language", async () => {
    const user = userEvent.setup();
    render(
      <SidebarProvider>
        <Sidebar mobileTitle="Navigation" mobileDescription="Le menu du site">
          <SidebarRail label="Basculer le menu" />
        </Sidebar>
        <SidebarTrigger label="Afficher le menu" />
      </SidebarProvider>,
    );
    expect(screen.queryByRole("button", { name: "Toggle Sidebar" })).toBeNull();
    expect(screen.getByRole("button", { name: "Basculer le menu" }).getAttribute("title")).toBe(
      "Basculer le menu",
    );
    expect(screen.getByRole("button", { name: "Afficher le menu" })).toBeTruthy();

    window.innerWidth = PHONE;
    render(
      <SidebarProvider>
        <Sidebar mobileTitle="Navigation" mobileDescription="Le menu du site" />
        <SidebarTrigger label="Ouvrir" />
      </SidebarProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Ouvrir" }));
    const sheet = await screen.findByRole("dialog", { name: "Navigation" });
    expect(sheet.getAttribute("aria-describedby")).toBeTruthy();
    expect(screen.getByText("Le menu du site")).toBeTruthy();
  });

  it("marks the active sub-item as the current page", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarMenuSub>
            <SidebarMenuSubItem>
              <SidebarMenuSubButton href="/a" isActive>
                A
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
            <SidebarMenuSubItem>
              <SidebarMenuSubButton href="/b">B</SidebarMenuSubButton>
            </SidebarMenuSubItem>
          </SidebarMenuSub>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByRole("link", { name: "A" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "B" }).hasAttribute("aria-current")).toBe(false);
  });

  it("leaves Ctrl+B to a textarea, an input and an editable region", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Shell />
        <textarea aria-label="Notes" />
        <input aria-label="Title" />
        <div contentEditable suppressContentEditableWarning role="textbox" aria-label="Body" />
      </>,
    );
    for (const name of ["Notes", "Title", "Body"]) {
      const field = screen.getByRole("textbox", { name });
      field.focus();
      const event = new KeyboardEvent("keydown", {
        key: "b",
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      });
      field.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      expect(panel().getAttribute("data-state")).toBe("expanded");
    }
    // Outside a field it still works.
    await user.click(document.body);
    await user.keyboard("{Control>}b{/Control}");
    expect(panel().getAttribute("data-state")).toBe("collapsed");
  });

  it("ignores a shortcut that something already handled", () => {
    render(<Shell />);
    const stop = (event: KeyboardEvent) => event.preventDefault();
    document.body.addEventListener("keydown", stop);
    document.body.dispatchEvent(
      new KeyboardEvent("keydown", { key: "b", ctrlKey: true, bubbles: true, cancelable: true }),
    );
    document.body.removeEventListener("keydown", stop);
    expect(panel().getAttribute("data-state")).toBe("expanded");
  });

  it("calls the rail's own onClick and then toggles, unless that prevents the default", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <SidebarProvider>
        <Sidebar>
          <SidebarRail onClick={onClick} />
        </Sidebar>
      </SidebarProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(panel().getAttribute("data-state")).toBe("collapsed");

    rerender(
      <SidebarProvider>
        <Sidebar>
          <SidebarRail onClick={(event) => event.preventDefault()} />
        </Sidebar>
      </SidebarProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }));
    expect(panel().getAttribute("data-state")).toBe("collapsed");
  });

  it("does not toggle from the trigger when its onClick calls preventDefault", async () => {
    const user = userEvent.setup();
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent />
        </Sidebar>
        <SidebarTrigger onClick={(event) => event.preventDefault()} />
      </SidebarProvider>,
    );
    await user.click(trigger());
    expect(panel().getAttribute("data-state")).toBe("expanded");
  });

  describe("props routing", () => {
    function Panel(props: React.ComponentProps<typeof Sidebar>) {
      return (
        <SidebarProvider>
          <Sidebar data-testid="panel" className="custom" dir="rtl" {...props}>
            <SidebarContent />
          </Sidebar>
        </SidebarProvider>
      );
    }

    it("puts className, dir and the other props on the same element on a desktop", () => {
      render(<Panel aria-label="Main" />);
      const surface = screen.getByTestId("panel");
      expect(surface.classList.contains("custom")).toBe(true);
      expect(surface.getAttribute("dir")).toBe("rtl");
      expect(surface.getAttribute("aria-label")).toBe("Main");
    });

    it("does the same for collapsible none", () => {
      render(<Panel collapsible="none" aria-label="Main" />);
      const surface = screen.getByTestId("panel");
      expect(surface.classList.contains("custom")).toBe(true);
      expect(surface.getAttribute("dir")).toBe("rtl");
      expect(surface.getAttribute("aria-label")).toBe("Main");
    });

    it("does the same on a phone, where the panel is the Sheet", async () => {
      const user = userEvent.setup();
      window.innerWidth = PHONE;
      render(
        <SidebarProvider>
          <Sidebar data-testid="panel" className="custom" dir="rtl" style={{ opacity: 0.9 }}>
            <SidebarContent />
          </Sidebar>
          <SidebarTrigger />
        </SidebarProvider>,
      );
      await user.click(trigger());
      const surface = await screen.findByRole("dialog", { name: "Sidebar" });
      expect(surface.getAttribute("data-testid")).toBe("panel");
      expect(surface.classList.contains("custom")).toBe(true);
      expect(surface.getAttribute("dir")).toBe("rtl");
      expect(surface.style.opacity).toBe("0.9");
      // The width variable the panel needs survives a caller's style.
      expect(surface.style.getPropertyValue("--sidebar-width")).not.toBe("");
    });
  });
});

describe("SidebarMenuSkeleton", () => {
  function Rows() {
    return (
      <SidebarProvider>
        <SidebarMenu>
          {[0, 1, 2, 3].map((i) => (
            <SidebarMenuItem key={i}>
              <SidebarMenuSkeleton />
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarProvider>
    );
  }
  const widths = (root: ParentNode) =>
    Array.from(root.querySelectorAll<HTMLElement>('[data-sidebar="menu-skeleton-text"]')).map(
      (el) => el.style.getPropertyValue("--skeleton-width"),
    );

  it("hydrates server markup without a mismatch, whatever Math.random says", async () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0.1);
    const html = renderToString(<Rows />);
    random.mockReturnValue(0.9);

    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const served = widths(container);
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const recoverable = vi.fn();
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      await act(async () => {
        root = hydrateRoot(container, <Rows />, { onRecoverableError: recoverable });
      });
      expect(recoverable).not.toHaveBeenCalled();
      expect(errors).not.toHaveBeenCalled();
      expect(widths(container)).toEqual(served);
    } finally {
      errors.mockRestore();
      random.mockRestore();
      act(() => root?.unmount());
      container.remove();
    }
  });

  it("still varies the width from row to row, between 50% and 90%", () => {
    const { container } = render(<Rows />);
    const found = widths(container);
    expect(new Set(found).size).toBeGreaterThan(1);
    for (const width of found) {
      const percent = parseInt(width, 10);
      expect(percent).toBeGreaterThanOrEqual(50);
      expect(percent).toBeLessThan(90);
    }
  });
});

/** The approved shell (#232): the collapse control on the brand row, an edge tab on a phone. */
function BrandShell({
  collapsible = "icon",
  ...props
}: React.ComponentProps<typeof SidebarProvider> & { collapsible?: "icon" | "offcanvas" }) {
  return (
    <SidebarProvider persist={false} {...props}>
      <Sidebar collapsible={collapsible}>
        <SidebarHeader>
          <SidebarBrand logo={<span>R</span>}>
            <span>Robomous</span>
          </SidebarBrand>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive>Inbox</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarEdgeTrigger />
      </Sidebar>
      <SidebarInset>
        <header>
          <SidebarEdgeTrigger />
          {collapsible === "offcanvas" && (
            <SidebarBrandTrigger>
              <span>R</span>
            </SidebarBrandTrigger>
          )}
        </header>
      </SidebarInset>
    </SidebarProvider>
  );
}

const toggles = () => screen.queryAllByRole("button", { name: "Toggle Sidebar" });

describe("Sidebar brand row and edge trigger (#232)", () => {
  it("puts one named, announced collapse button on the brand row of an expanded desktop sidebar", () => {
    render(<BrandShell />);
    expect(toggles()).toHaveLength(1);
    const collapse = toggles()[0]!;
    expect(collapse.getAttribute("type")).toBe("button");
    expect(collapse.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById(collapse.getAttribute("aria-controls")!)).toBe(panel());
    expect(screen.getByText("Robomous")).toBeTruthy();
  });

  it("collapses to the logo, which expands it again, and focus follows the control each time", async () => {
    const user = userEvent.setup();
    render(<BrandShell />);

    await user.click(toggles()[0]!);
    expect(panel().getAttribute("data-state")).toBe("collapsed");
    // The collapse button is gone; the logo is the button now, and it holds focus.
    const logo = screen.getByRole("button", { name: "Toggle Sidebar" });
    expect(logo.getAttribute("data-slot")).toBe("sidebar-brand-trigger");
    expect(logo.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(logo);
    expect(screen.queryByText("Robomous")).toBeNull();

    await user.keyboard("{Enter}");
    expect(panel().getAttribute("data-state")).toBe("expanded");
    const collapse = screen.getByRole("button", { name: "Toggle Sidebar" });
    expect(collapse.getAttribute("data-slot")).toBe("sidebar-collapse");
    expect(document.activeElement).toBe(collapse);
  });

  it("keeps focus when the shortcut swaps the control that holds it", async () => {
    const user = userEvent.setup();
    render(<BrandShell />);
    toggles()[0]!.focus();

    await user.keyboard("{Control>}b{/Control}");

    expect(panel().getAttribute("data-state")).toBe("collapsed");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Toggle Sidebar" }));
  });

  it("does not move focus to the logo when the panel collapsed from elsewhere", async () => {
    const user = userEvent.setup();
    render(<BrandShell />);
    const inbox = screen.getByRole("button", { name: "Inbox" });
    inbox.focus();

    await user.keyboard("{Control>}b{/Control}");

    expect(document.activeElement).toBe(inbox);
  });

  it("shows the logo in the page's header only while an offcanvas sidebar is collapsed", async () => {
    const user = userEvent.setup();
    render(<BrandShell collapsible="offcanvas" />);
    expect(document.querySelector("[data-slot=sidebar-brand-trigger]")).toBeNull();

    await user.click(toggles()[0]!);

    const logo = document.querySelector<HTMLElement>("[data-slot=sidebar-brand-trigger]")!;
    expect(logo.closest("header")).not.toBeNull();
    expect(document.activeElement).toBe(logo);
    await user.click(logo);
    expect(panel().getAttribute("data-state")).toBe("expanded");
    expect(document.querySelector("[data-slot=sidebar-brand-trigger]")).toBeNull();
  });

  it("turns the shell's transitions off for a shortcut toggle only", async () => {
    const user = userEvent.setup();
    render(<BrandShell />);
    const wrapper = document.querySelector<HTMLElement>("[data-slot=sidebar-wrapper]")!;

    await user.click(toggles()[0]!);
    expect(wrapper.hasAttribute("data-instant")).toBe(false);

    await user.keyboard("{Control>}b{/Control}");
    expect(wrapper.hasAttribute("data-instant")).toBe(true);
    await waitFor(() => expect(wrapper.hasAttribute("data-instant")).toBe(false));
  });

  it("clears the instant flag even when a held shortcut repeats as the flag clears", async () => {
    // Regression: a repeat that landed between the clearing frame and its render left the flag on
    // for good, and with it every transition in the shell off.
    const frames: FrameRequestCallback[] = [];
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    const caf = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => undefined);
    const runFrames = () => {
      while (frames.length) frames.shift()!(0);
    };
    try {
      render(<BrandShell />);
      const wrapper = document.querySelector<HTMLElement>("[data-slot=sidebar-wrapper]")!;
      const press = () =>
        window.dispatchEvent(new KeyboardEvent("keydown", { key: "b", ctrlKey: true }));

      act(() => press());
      expect(wrapper.hasAttribute("data-instant")).toBe(true);
      // The clearing frame runs, and before React renders it the key repeats.
      act(() => {
        runFrames();
        press();
      });
      act(() => runFrames());
      act(() => runFrames());

      expect(wrapper.hasAttribute("data-instant")).toBe(false);
    } finally {
      raf.mockRestore();
      caf.mockRestore();
    }
  });

  it("respects a preventDefault from the caller's onClick on the logo", async () => {
    const user = userEvent.setup();
    render(
      <SidebarProvider persist={false} defaultOpen={false}>
        <Sidebar collapsible="offcanvas" />
        <SidebarBrandTrigger onClick={(event) => event.preventDefault()}>R</SidebarBrandTrigger>
      </SidebarProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Toggle Sidebar" }));
    expect(panel().getAttribute("data-state")).toBe("collapsed");
  });

  it("draws no edge trigger on a desktop", () => {
    render(<BrandShell />);
    expect(document.querySelector("[data-slot=sidebar-edge-trigger]")).toBeNull();
  });

  it("opens the phone's Sheet from the tab on the screen's edge and closes it from the knob", async () => {
    const user = userEvent.setup();
    window.innerWidth = PHONE;
    render(<BrandShell />);
    // On a phone the brand row has no collapse button and the logo is no button.
    expect(toggles()).toHaveLength(1);
    const tab = toggles()[0]!;
    expect(tab.getAttribute("data-slot")).toBe("sidebar-edge-trigger");
    expect(tab.getAttribute("aria-expanded")).toBe("false");
    expect(tab.hasAttribute("aria-controls")).toBe(false);

    await user.click(tab);
    const sheet = await screen.findByRole("dialog", { name: "Sidebar" });
    expect(tab.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById(tab.getAttribute("aria-controls")!)).toBe(sheet);
    const knob = within(sheet).getByRole("button", { name: "Toggle Sidebar" });
    expect(knob.getAttribute("data-slot")).toBe("sidebar-edge-trigger");
    expect(knob.getAttribute("aria-expanded")).toBe("true");

    await user.click(knob);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(tab));
  });

  it("names the brand row's controls from props, for another language", () => {
    render(
      <SidebarProvider persist={false}>
        <Sidebar collapsible="icon">
          <SidebarBrand logo="R" label="Basculer la barre">
            Robomous
          </SidebarBrand>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByRole("button", { name: "Basculer la barre" })).toBeTruthy();
  });
});
