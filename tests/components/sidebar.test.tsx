/**
 * Sidebar: the shell state a product leans on. The trigger and the keyboard
 * shortcut toggle it, the state is exposed as `data-state` for styling and
 * persisted in a cookie, a controlled caller is told, an active item says so
 * in an attribute, and under the breakpoint the whole thing becomes a Sheet —
 * a labelled dialog — instead of a fixed panel.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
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
    screen.getByRole("button", { name: "Datasets" }).focus();
    expect(await screen.findByRole("tooltip")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
