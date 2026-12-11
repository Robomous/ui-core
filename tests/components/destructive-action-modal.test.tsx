/**
 * DestructiveActionModal: the type-to-confirm gate, what `loading` and `error`
 * do to the buttons and to focus, and that the gate reopens empty however the
 * modal was closed. It is an `alertdialog` on the Dialog base; the real-browser
 * focus checks are in tests/browser/destructive-action-modal.spec.ts.
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState, type ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";

import { DestructiveActionModal } from "../../src/components/destructive-action-modal";

type Props = ComponentProps<typeof DestructiveActionModal>;

const base: Props = {
  title: "Delete Robot",
  description: "rb-07 will be removed from the fleet.",
  verificationPhrase: "rb-07",
  verificationLabel: "robot ID",
  confirmLabel: "Delete Robot",
  onConfirm: () => {},
};

const gate = () => screen.getByLabelText(/To confirm, type the robot ID/) as HTMLInputElement;
// While loading, the spinner's own "Loading" label joins the name.
const confirmButton = () => screen.getByRole("button", { name: /Delete Robot$/ });
const cancelButton = () => screen.getByRole("button", { name: "Cancel" });
const isDisabled = (el: HTMLElement) => (el as HTMLButtonElement).disabled;
const overlay = () => document.querySelector('[data-slot="dialog-overlay"]')!;

/** A caller that owns `open`, as the docs say to, and closes it when the action settles. */
function Controlled() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <DestructiveActionModal
        {...base}
        open={open}
        onOpenChange={setOpen}
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}

/** The reader closes the modal one way, then reopens it and finds the gate empty. */
const closers = {
  Escape: (user: ReturnType<typeof userEvent.setup>) => user.keyboard("{Escape}"),
  Cancel: (user: ReturnType<typeof userEvent.setup>) => user.click(cancelButton()),
};

describe("DestructiveActionModal", () => {
  describe("semantics", () => {
    it("is an alertdialog, named by its title and described by its description", () => {
      render(<DestructiveActionModal {...base} defaultOpen />);
      const dialog = screen.getByRole("alertdialog", { name: "Delete Robot" });
      expect(screen.getByRole("alertdialog", { description: base.description as string })).toBe(
        dialog,
      );
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("takes focus into the typed input on open", () => {
      render(<DestructiveActionModal {...base} defaultOpen />);
      expect(document.activeElement).toBe(gate());
    });

    it("names the input by the prompt, with the phrase to type in it", () => {
      render(<DestructiveActionModal {...base} defaultOpen />);
      expect(screen.getByRole("textbox", { name: "To confirm, type the robot ID rb-07" })).toBe(
        gate(),
      );
    });
  });

  describe("resource", () => {
    it("draws the resource as a region named by it, with its environment and counts", () => {
      render(
        <DestructiveActionModal
          {...base}
          defaultOpen
          resource={{
            detail: "Atlas fleet · Monterrey",
            environment: "prod",
            counts: [
              { label: "Missions", value: 128 },
              { label: "Telemetry", value: "30 d" },
            ],
          }}
        />,
      );
      // `name` defaults to the verification phrase.
      const region = screen.getByRole("region", { name: "rb-07" });
      expect(region.textContent).toContain("Atlas fleet · Monterrey");
      expect(region.textContent).toContain("prod");
      const terms = within(region)
        .getAllByRole("term")
        .map((term) => term.textContent);
      const values = within(region)
        .getAllByRole("definition")
        .map((value) => value.textContent);
      expect(terms).toEqual(["Missions", "Telemetry"]);
      expect(values).toEqual(["128", "30 d"]);
      // The gate is unchanged: focus still starts in the input.
      expect(document.activeElement).toBe(gate());
    });

    it("takes a name of its own, and draws no counts or badge it was not given", () => {
      render(<DestructiveActionModal {...base} defaultOpen resource={{ name: "Robot rb-07" }} />);
      const region = screen.getByRole("region", { name: "Robot rb-07" });
      expect(within(region).queryByRole("term")).toBeNull();
      expect(region.querySelector('[data-slot="badge"]')).toBeNull();
    });

    it("draws nothing without a resource", () => {
      render(<DestructiveActionModal {...base} defaultOpen />);
      expect(screen.queryByRole("region")).toBeNull();
    });
  });

  describe("the gate", () => {
    it("unlocks only on an exact match: not a prefix, another case or trailing space", async () => {
      const user = userEvent.setup();
      render(<DestructiveActionModal {...base} defaultOpen />);
      expect(isDisabled(confirmButton())).toBe(true);

      await user.type(gate(), "rb-0");
      expect(isDisabled(confirmButton())).toBe(true);
      await user.type(gate(), "7");
      expect(isDisabled(confirmButton())).toBe(false);

      await user.clear(gate());
      await user.type(gate(), "RB-07");
      expect(isDisabled(confirmButton())).toBe(true);

      await user.clear(gate());
      await user.type(gate(), "rb-07 ");
      expect(isDisabled(confirmButton())).toBe(true);
    });

    it("does not confirm on Enter until the phrase matches", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(<DestructiveActionModal {...base} defaultOpen onConfirm={onConfirm} />);
      await user.type(gate(), "rb-0{Enter}");
      expect(onConfirm).not.toHaveBeenCalled();
      await user.type(gate(), "7{Enter}");
      expect(onConfirm).toHaveBeenCalledTimes(1);
    });

    it("confirms from the button once unlocked, and Cancel closes without confirming", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      const onOpenChange = vi.fn();
      render(
        <DestructiveActionModal
          {...base}
          defaultOpen
          onConfirm={onConfirm}
          onOpenChange={onOpenChange}
        />,
      );
      await user.type(gate(), "rb-07");
      await user.click(confirmButton());
      expect(onConfirm).toHaveBeenCalledTimes(1);
      // The caller closes the modal; confirming alone does not.
      expect(onOpenChange).not.toHaveBeenCalled();

      await user.click(cancelButton());
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onConfirm).toHaveBeenCalledTimes(1);
    });
  });

  describe("dismissal", () => {
    it("closes on Escape when idle", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<DestructiveActionModal {...base} defaultOpen onOpenChange={onOpenChange} />);
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("closes on an outside click when idle", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<DestructiveActionModal {...base} defaultOpen onOpenChange={onOpenChange} />);
      await user.click(overlay());
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("ignores Escape and an outside click while loading", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(<DestructiveActionModal {...base} defaultOpen loading onOpenChange={onOpenChange} />);
      await user.keyboard("{Escape}");
      await user.click(overlay());
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.getByRole("alertdialog")).toBeTruthy();
    });
  });

  describe("loading", () => {
    it("blocks the action, Cancel and typing, and marks the primary busy", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      const onOpenChange = vi.fn();
      const props = { ...base, defaultOpen: true, onConfirm, onOpenChange };
      const { rerender } = render(<DestructiveActionModal {...props} />);
      await user.type(gate(), "rb-07");
      rerender(<DestructiveActionModal {...props} loading />);

      expect(confirmButton().getAttribute("aria-busy")).toBe("true");
      expect(confirmButton().getAttribute("aria-disabled")).toBe("true");
      expect(cancelButton().getAttribute("aria-disabled")).toBe("true");
      expect(gate().getAttribute("aria-disabled")).toBe("true");

      await user.click(confirmButton());
      confirmButton().focus();
      await user.keyboard("{Enter}");
      await user.click(cancelButton());
      await user.type(gate(), "x");
      expect(onConfirm).not.toHaveBeenCalled();
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(gate().value).toBe("rb-07");
    });

    it("keeps focus inside the modal, on the control that had it", async () => {
      const user = userEvent.setup();
      const props = { ...base, defaultOpen: true };
      const { rerender } = render(<DestructiveActionModal {...props} />);
      await user.type(gate(), "rb-07");

      // Focus on the input when loading starts: it stays there.
      rerender(<DestructiveActionModal {...props} loading />);
      expect(document.activeElement).toBe(gate());

      // Focus on the primary (a click): loading must not drop it to <body>.
      rerender(<DestructiveActionModal {...props} />);
      confirmButton().focus();
      rerender(<DestructiveActionModal {...props} loading />);
      expect(document.activeElement).toBe(confirmButton());

      // Focus on Cancel: same.
      rerender(<DestructiveActionModal {...props} />);
      cancelButton().focus();
      rerender(<DestructiveActionModal {...props} loading />);
      expect(document.activeElement).toBe(cancelButton());

      // jsdom does not blur a control that becomes `disabled`, a browser does:
      // so none of the three may be, or focus would fall to <body> there.
      for (const control of [gate(), confirmButton(), cancelButton()]) {
        expect(control.matches(":disabled")).toBe(false);
      }
    });
  });

  describe("error", () => {
    it("announces the failure as an alert that describes the input", () => {
      render(<DestructiveActionModal {...base} defaultOpen error="Couldn't remove rb-07." />);
      const alert = screen.getByRole("alert");
      expect(alert.textContent).toBe("Couldn't remove rb-07.");
      expect(gate().getAttribute("aria-describedby")).toBe(alert.id);
      expect(gate().getAttribute("aria-invalid")).toBe("true");
      expect(screen.getByRole("textbox", { description: "Couldn't remove rb-07." })).toBe(gate());
    });

    it("reads an Error's message, and has no alert without one", () => {
      const { rerender } = render(
        <DestructiveActionModal {...base} defaultOpen error={new Error("Network down.")} />,
      );
      expect(screen.getByRole("alert").textContent).toBe("Network down.");
      rerender(<DestructiveActionModal {...base} defaultOpen error={null} />);
      expect(screen.queryByRole("alert")).toBeNull();
      expect(gate().hasAttribute("aria-describedby")).toBe(false);
      expect(gate().hasAttribute("aria-invalid")).toBe(false);
    });

    it("returns focus to the input when a failure ends loading, wherever focus was", async () => {
      const user = userEvent.setup();
      const props = { ...base, defaultOpen: true };
      const { rerender } = render(<DestructiveActionModal {...props} />);
      await user.type(gate(), "rb-07");
      confirmButton().focus();

      rerender(<DestructiveActionModal {...props} loading />);
      expect(document.activeElement).toBe(confirmButton());

      rerender(<DestructiveActionModal {...props} error="Couldn't remove." />);
      await waitFor(() => expect(document.activeElement).toBe(gate()));
      // The typed text survives, so a retry needs no retyping.
      expect(gate().value).toBe("rb-07");
      expect(isDisabled(confirmButton())).toBe(false);
    });

    it("moves focus to the input when an error arrives with no loading in between", async () => {
      const user = userEvent.setup();
      const props = { ...base, defaultOpen: true };
      const { rerender } = render(<DestructiveActionModal {...props} />);
      await user.type(gate(), "rb-07");
      confirmButton().focus();
      rerender(<DestructiveActionModal {...props} error="Couldn't remove." />);
      await waitFor(() => expect(document.activeElement).toBe(gate()));
    });

    it("leaves focus alone while an unchanged error stays on screen", () => {
      const props = { ...base, defaultOpen: true, error: "Couldn't remove." };
      const { rerender } = render(<DestructiveActionModal {...props} />);
      cancelButton().focus();
      rerender(<DestructiveActionModal {...props} cancelLabel="Cancel" />);
      expect(document.activeElement).toBe(cancelButton());
    });
  });

  // It has no trigger part, so a button of the caller's sets `open`, and Radix
  // has nothing to return focus to: the Dialog hands it back to the opener (#64, #140).
  describe("focus returns to the button that set open", () => {
    const paths = {
      Escape: (user: ReturnType<typeof userEvent.setup>) => user.keyboard("{Escape}"),
      Cancel: (user: ReturnType<typeof userEvent.setup>) => user.click(cancelButton()),
      "a confirm that sets open to false": async (user: ReturnType<typeof userEvent.setup>) => {
        await user.type(gate(), "rb-07");
        await user.click(confirmButton());
      },
      "a click outside": (user: ReturnType<typeof userEvent.setup>) => user.click(overlay()),
    };

    it.each(Object.keys(paths) as (keyof typeof paths)[])("after %s", async (how) => {
      const user = userEvent.setup();
      render(<Controlled />);
      const opener = screen.getByRole("button", { name: "Open" });
      await user.click(opener);
      await screen.findByRole("alertdialog");
      expect(document.activeElement).toBe(gate());

      await paths[how](user);
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      await waitFor(() => expect(document.activeElement).toBe(opener));
    });
  });

  // A confirm that removes the row whose button opened the modal leaves nothing
  // to return to; without `fallbackFocus`, focus fell to <body> (#145).
  describe("fallbackFocus, when the confirm removed the opener", () => {
    function Rows() {
      const [robots, setRobots] = useState(["rb-06", "rb-07", "rb-08"]);
      const [target, setTarget] = useState("rb-07");
      const [open, setOpen] = useState(false);
      const heading = useRef<HTMLHeadingElement>(null);
      return (
        <>
          <h2 ref={heading} tabIndex={-1}>
            Robots
          </h2>
          {robots.map((robot) => (
            <button
              key={robot}
              type="button"
              onClick={() => {
                setTarget(robot);
                setOpen(true);
              }}
            >
              Delete {robot}
            </button>
          ))}
          <DestructiveActionModal
            {...base}
            verificationPhrase={target}
            open={open}
            onOpenChange={setOpen}
            onConfirm={() => {
              setRobots((current) => current.filter((robot) => robot !== target));
              setOpen(false);
            }}
            fallbackFocus={heading}
          />
        </>
      );
    }

    it("moves focus to the element the caller names", async () => {
      const user = userEvent.setup();
      render(<Rows />);
      await user.click(screen.getByRole("button", { name: "Delete rb-07" }));
      await screen.findByRole("alertdialog");
      await user.type(gate(), "rb-07");
      await user.click(confirmButton());

      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      expect(screen.queryByRole("button", { name: "Delete rb-07" })).toBeNull();
      await waitFor(() =>
        expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Robots" })),
      );
    });

    it.each(Object.keys(closers) as (keyof typeof closers)[])(
      "still returns focus to the opener after %s, which left it in place",
      async (how) => {
        const user = userEvent.setup();
        render(<Rows />);
        const opener = screen.getByRole("button", { name: "Delete rb-08" });
        await user.click(opener);
        await screen.findByRole("alertdialog");
        await closers[how](user);
        await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
        await waitFor(() => expect(document.activeElement).toBe(opener));
      },
    );
  });

  describe("reopening", () => {
    it("starts empty after a confirm closes it through the controlled `open`", async () => {
      const user = userEvent.setup();
      render(<Controlled />);
      await user.click(screen.getByRole("button", { name: "Open" }));
      await user.type(gate(), "rb-07");
      await user.click(confirmButton());
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());

      await user.click(screen.getByRole("button", { name: "Open" }));
      expect(gate().value).toBe("");
      expect(isDisabled(confirmButton())).toBe(true);
    });

    it.each(Object.keys(closers) as (keyof typeof closers)[])(
      "starts empty after %s, controlled",
      async (how) => {
        const user = userEvent.setup();
        render(<Controlled />);
        await user.click(screen.getByRole("button", { name: "Open" }));
        await user.type(gate(), "rb-07");
        await closers[how](user);
        await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());

        await user.click(screen.getByRole("button", { name: "Open" }));
        expect(gate().value).toBe("");
        expect(isDisabled(confirmButton())).toBe(true);
      },
    );

    it.each(Object.keys(closers) as (keyof typeof closers)[])(
      "starts empty after %s, uncontrolled",
      async (how) => {
        const user = userEvent.setup();
        render(<DestructiveActionModal {...base} trigger={<button type="button">Open</button>} />);
        await user.click(screen.getByRole("button", { name: "Open" }));
        await user.type(gate(), "rb-07");
        expect(isDisabled(confirmButton())).toBe(false);
        await closers[how](user);
        await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());

        await user.click(screen.getByRole("button", { name: "Open" }));
        expect(gate().value).toBe("");
        expect(isDisabled(confirmButton())).toBe(true);
      },
    );
  });
});
