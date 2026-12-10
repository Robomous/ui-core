/**
 * Dialog and Sheet: the guarantees Radix makes and this package must not
 * break by wrapping — focus moves in and comes back, Escape closes, the close
 * control is a real button, and the title/description relationships are wired.
 */

import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { Button } from "../../src/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../../src/components/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../src/components/dropdown-menu";
import { Input } from "../../src/components/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../../src/components/sheet";

function Demo() {
  return (
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Narrowing</DialogTitle>
        <DialogDescription>one class narrows</DialogDescription>
        <Input aria-label="Name" />
      </DialogContent>
    </Dialog>
  );
}

function textOf(ids: string | null): (string | null)[] {
  return (ids ?? "")
    .split(" ")
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent ?? null);
}

describe("Dialog", () => {
  it("opens from its trigger and moves focus inside", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Open" }));
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    const trigger = screen.getByRole("button", { name: "Open" });

    await user.click(trigger);
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("has an accessible close control, and it closes", async () => {
    const user = userEvent.setup();
    render(<Demo />);

    await user.click(screen.getByRole("button", { name: "Open" }));
    await screen.findByRole("dialog");
    const close = screen.getByRole("button", { name: "Close" });
    expect(close.tagName).toBe("BUTTON");
    await user.click(close);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is labelled by its title and described by its description", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Narrowing</DialogTitle>
          <DialogDescription>one class narrows</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Narrowing" });
    expect(textOf(dialog.getAttribute("aria-describedby"))).toEqual(["one class narrows"]);
  });

  it("points aria-describedby at every description when the caller names them", () => {
    render(
      <Dialog open>
        <DialogContent aria-describedby="d1 d2">
          <DialogTitle>Narrowing</DialogTitle>
          <DialogDescription id="d1">one class narrows</DialogDescription>
          <DialogDescription id="d2">nothing becomes invalid</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog");
    expect(textOf(dialog.getAttribute("aria-describedby"))).toEqual([
      "one class narrows",
      "nothing becomes invalid",
    ]);
  });
});

describe("Sheet", () => {
  function SheetDemo() {
    return (
      <Sheet>
        <SheetTrigger>Filters</SheetTrigger>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Narrow the list</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    );
  }

  it("opens as a dialog on the requested side, labelled and described", async () => {
    const user = userEvent.setup();
    render(<SheetDemo />);
    await user.click(screen.getByRole("button", { name: "Filters" }));

    const dialog = await screen.findByRole("dialog", { name: "Filters" });
    expect(dialog.getAttribute("data-slot")).toBe("sheet-content");
    expect(dialog.getAttribute("data-side")).toBe("left");
    expect(textOf(dialog.getAttribute("aria-describedby"))).toEqual(["Narrow the list"]);
  });

  it("closes from its close control and on Escape", async () => {
    const user = userEvent.setup();
    render(<SheetDemo />);

    await user.click(screen.getByRole("button", { name: "Filters" }));
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Filters" }));
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

/**
 * A dialog opened from state has no DialogTrigger, and Radix returns focus only
 * to a trigger. DialogContent and SheetContent remember the opener and hand
 * focus back to it (#64).
 */
describe("focus returns to the opener without a trigger", () => {
  function FromState({
    kind,
    onCloseAutoFocus,
    unmountOpener = false,
  }: {
    kind: "dialog" | "sheet";
    onCloseAutoFocus?: (event: Event) => void;
    unmountOpener?: boolean;
  }) {
    const [open, setOpen] = React.useState(false);
    const Root = kind === "dialog" ? Dialog : Sheet;
    const Content = kind === "dialog" ? DialogContent : SheetContent;
    const Title = kind === "dialog" ? DialogTitle : SheetTitle;
    return (
      <>
        {!(unmountOpener && open) && (
          <button type="button" onClick={() => setOpen(true)}>
            Open details
          </button>
        )}
        <Root open={open} onOpenChange={setOpen}>
          <Content onCloseAutoFocus={onCloseAutoFocus}>
            <Title>Details</Title>
            <Input aria-label="Notes" autoFocus />
          </Content>
        </Root>
      </>
    );
  }

  for (const kind of ["dialog", "sheet"] as const) {
    it(`${kind}: Escape hands focus back to the button that set open`, async () => {
      const user = userEvent.setup();
      render(<FromState kind={kind} />);
      const opener = screen.getByRole("button", { name: "Open details" });
      await user.click(opener);
      await screen.findByRole("dialog");
      await user.keyboard("{Escape}");
      await waitFor(() => expect(document.activeElement).toBe(opener));
    });
  }

  it("leaves focus alone when the caller's onCloseAutoFocus prevents it", async () => {
    const user = userEvent.setup();
    render(<FromState kind="dialog" onCloseAutoFocus={(event) => event.preventDefault()} />);
    const opener = screen.getByRole("button", { name: "Open details" });
    await user.click(opener);
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).not.toBe(opener);
  });

  it("does nothing when the opener has left the page", async () => {
    const user = userEvent.setup();
    render(<FromState kind="dialog" unmountOpener />);
    await user.click(screen.getByRole("button", { name: "Open details" }));
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(document.body);
  });
});

/**
 * A confirm can remove the very row whose button opened the dialog. With the
 * opener gone there is nothing to return to, and focus fell to <body>.
 * `fallbackFocus` names where the reader goes on from there (#145).
 */
describe("fallbackFocus, when the opener has left the page", () => {
  function Rows({
    kind,
    onCloseAutoFocus,
  }: {
    kind: "dialog" | "sheet";
    onCloseAutoFocus?: (event: Event) => void;
  }) {
    const [rows, setRows] = React.useState(["alpha", "beta", "gamma"]);
    const [target, setTarget] = React.useState<string | null>(null);
    const list = React.useRef<HTMLUListElement>(null);
    const Root = kind === "dialog" ? Dialog : Sheet;
    const Content = kind === "dialog" ? DialogContent : SheetContent;
    const Title = kind === "dialog" ? DialogTitle : SheetTitle;
    const Close = kind === "dialog" ? DialogClose : SheetClose;
    const removedAt = React.useRef(0);
    return (
      <>
        <ul ref={list}>
          {rows.map((row) => (
            <li key={row}>
              <button type="button" onClick={() => setTarget(row)}>
                Remove {row}
              </button>
            </li>
          ))}
        </ul>
        <Root open={target !== null} onOpenChange={(open) => !open && setTarget(null)}>
          <Content
            onCloseAutoFocus={onCloseAutoFocus}
            // Called at close time, so it sees the list without the removed row.
            fallbackFocus={() => list.current?.querySelectorAll("button")[removedAt.current]}
          >
            <Title>Remove {target}?</Title>
            <Close asChild>
              <button type="button">Cancel</button>
            </Close>
            <button
              type="button"
              onClick={() => {
                removedAt.current = rows.indexOf(target!);
                setRows((current) => current.filter((row) => row !== target));
                setTarget(null);
              }}
            >
              Confirm
            </button>
          </Content>
        </Root>
      </>
    );
  }

  for (const kind of ["dialog", "sheet"] as const) {
    it(`${kind}: a confirm that removes the opener's row focuses the row that took its place`, async () => {
      const user = userEvent.setup();
      render(<Rows kind={kind} />);
      await user.click(screen.getByRole("button", { name: "Remove beta" }));
      await screen.findByRole("dialog");
      await user.click(screen.getByRole("button", { name: "Confirm" }));

      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      expect(screen.queryByRole("button", { name: "Remove beta" })).toBeNull();
      await waitFor(() =>
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove gamma" })),
      );
    });

    it(`${kind}: Cancel still returns focus to the opener, which is still there`, async () => {
      const user = userEvent.setup();
      render(<Rows kind={kind} />);
      const opener = screen.getByRole("button", { name: "Remove beta" });
      await user.click(opener);
      await screen.findByRole("dialog");
      await user.click(screen.getByRole("button", { name: "Cancel" }));
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      await waitFor(() => expect(document.activeElement).toBe(opener));
    });
  }

  it("gives way to the caller's onCloseAutoFocus that prevents it", async () => {
    const user = userEvent.setup();
    render(<Rows kind="dialog" onCloseAutoFocus={(event) => event.preventDefault()} />);
    await user.click(screen.getByRole("button", { name: "Remove beta" }));
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).not.toBe(screen.getByRole("button", { name: "Remove gamma" }));
  });
});

/**
 * #64's fix was only tested on Escape. A reader can also leave through the
 * corner X, a Cancel (`DialogClose` / `SheetClose`) or a confirm that sets
 * `open` to `false` itself (#140). Each is a different route into Radix's
 * `onOpenChange`, and each must end with focus on the opener.
 */
describe("focus returns to the opener through every close path", () => {
  function FromState({ kind }: { kind: "dialog" | "sheet" }) {
    const [open, setOpen] = React.useState(false);
    const Root = kind === "dialog" ? Dialog : Sheet;
    const Content = kind === "dialog" ? DialogContent : SheetContent;
    const Title = kind === "dialog" ? DialogTitle : SheetTitle;
    const Close = kind === "dialog" ? DialogClose : SheetClose;
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Open details
        </button>
        <Root open={open} onOpenChange={setOpen}>
          <Content>
            <Title>Details</Title>
            <Input aria-label="Notes" autoFocus />
            <Close asChild>
              <button type="button">Cancel</button>
            </Close>
            <button type="button" onClick={() => setOpen(false)}>
              Confirm
            </button>
          </Content>
        </Root>
      </>
    );
  }

  type User = ReturnType<typeof userEvent.setup>;
  const paths: Record<string, (user: User) => Promise<void>> = {
    "the close button": (user) => user.click(screen.getByRole("button", { name: "Close" })),
    Cancel: (user) => user.click(screen.getByRole("button", { name: "Cancel" })),
    "a confirm that sets open to false": (user) =>
      user.click(screen.getByRole("button", { name: "Confirm" })),
  };

  for (const kind of ["dialog", "sheet"] as const) {
    for (const [name, close] of Object.entries(paths)) {
      it(`${kind}: ${name} hands focus back to the button that set open`, async () => {
        const user = userEvent.setup();
        render(<FromState kind={kind} />);
        const opener = screen.getByRole("button", { name: "Open details" });
        await user.click(opener);
        await screen.findByRole("dialog");
        // The autoFocus field took focus first, and the opener is still found.
        await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText("Notes")));

        await close(user);
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        await waitFor(() => expect(document.activeElement).toBe(opener));
      });
    }

    it(`${kind}: it holds on every round, closing a different way each time`, async () => {
      const user = userEvent.setup();
      render(<FromState kind={kind} />);
      const opener = screen.getByRole("button", { name: "Open details" });
      for (const close of Object.values(paths)) {
        await user.click(opener);
        await screen.findByRole("dialog");
        await close(user);
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        await waitFor(() => expect(document.activeElement).toBe(opener));
      }
    });
  }
});

/**
 * A menu item cannot hold a trigger: it unmounts the moment it is chosen. The
 * dialog is rendered beside the menu and the item's `onSelect` sets `open`.
 */
describe("a dialog opened from a menu item", () => {
  function FromMenu({ withFallback = false }: { withFallback?: boolean }) {
    const [open, setOpen] = React.useState(false);
    const elsewhere = React.useRef<HTMLButtonElement>(null);
    return (
      <>
        <button ref={elsewhere} type="button">
          Elsewhere
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Actions</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => setOpen(true)}>Rename</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent fallbackFocus={withFallback ? elsewhere : undefined}>
            <DialogTitle>Rename</DialogTitle>
            <Input aria-label="Name" autoFocus />
            <DialogClose asChild>
              <button type="button">Cancel</button>
            </DialogClose>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  const closers = {
    Escape: (user: ReturnType<typeof userEvent.setup>) => user.keyboard("{Escape}"),
    "the close button": (user: ReturnType<typeof userEvent.setup>) =>
      user.click(screen.getByRole("button", { name: "Close" })),
    Cancel: (user: ReturnType<typeof userEvent.setup>) =>
      user.click(screen.getByRole("button", { name: "Cancel" })),
  };

  for (const [name, close] of Object.entries(closers)) {
    it(`${name} leaves focus on the menu's trigger, not on the body`, async () => {
      const user = userEvent.setup();
      render(<FromMenu />);
      const trigger = screen.getByRole("button", { name: "Actions" });
      await user.click(trigger);
      await user.click(await screen.findByRole("menuitem", { name: "Rename" }));
      await screen.findByRole("dialog");
      await close(user);
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      await waitFor(() => expect(document.activeElement).toBe(trigger));
    });
  }

  it("prefers the menu's trigger to fallbackFocus: the reader came from there", async () => {
    const user = userEvent.setup();
    render(<FromMenu withFallback />);
    const trigger = screen.getByRole("button", { name: "Actions" });
    await user.click(trigger);
    await user.click(await screen.findByRole("menuitem", { name: "Rename" }));
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });
});
