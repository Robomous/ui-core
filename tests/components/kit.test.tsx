import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CodeBlock } from "../../src/components/code-block";
import { DestructiveActionModal } from "../../src/components/destructive-action-modal";
import { DropdownMenuItem } from "../../src/components/dropdown-menu";
import { ErrorMessage } from "../../src/components/error";
import { FilterParamsBar, useFilterParams } from "../../src/components/filter-params";
import { LoadingDots } from "../../src/components/loading-dots";
import { SearchInput } from "../../src/components/search-input";
import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "../../src/components/show-more";
import { Snippet } from "../../src/components/snippet";
import { SplitButton } from "../../src/components/split-button";

/** A clipboard jsdom does not have, recorded. */
function stubClipboard() {
  const writeText = vi.fn(async () => {});
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  return writeText;
}

/** A clipboard whose write is refused, as when permission is denied. */
function stubRejectingClipboard() {
  const writeText = vi.fn(async () => {
    throw new DOMException("denied", "NotAllowedError");
  });
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  return writeText;
}

/** No async clipboard at all, as on an insecure origin. */
function stubMissingClipboard() {
  Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
}

afterEach(() => {
  window.history.replaceState(null, "", "/");
  Reflect.deleteProperty(navigator, "clipboard");
});

describe("Snippet", () => {
  it("takes the documented onCopy(text) and a caller's own button name", () => {
    // The type is the test: tsc fails this file if onCopy is intersected with
    // the div's ClipboardEventHandler again.
    render(<Snippet text="x" onCopy={(text: string) => void text} />);
    // @ts-expect-error onCopy receives the copied text, not a ClipboardEvent
    render(<Snippet text="x" onCopy={(event: React.ClipboardEvent) => void event} />);
  });

  it("names the copy button by copyLabel, so several snippets are told apart", async () => {
    const writeText = stubClipboard();
    render(
      <>
        <Snippet text="a" copyLabel="Copy install command" copiedLabel="Install command copied" />
        <Snippet text="b" copyLabel="Copy run command" />
      </>,
    );
    expect(
      screen.getAllByRole("button").map((button) => button.getAttribute("aria-label")),
    ).toEqual(["Copy install command", "Copy run command"]);
    await userEvent.click(screen.getByRole("button", { name: "Copy install command" }));
    expect(writeText).toHaveBeenCalledWith("a");
    expect(await screen.findByText("Install command copied")).toBeTruthy();
  });

  it("calls onCopy with the text only after the write succeeded", async () => {
    stubClipboard();
    const onCopy = vi.fn();
    const onCopyError = vi.fn();
    render(<Snippet text="make flash" onCopy={onCopy} onCopyError={onCopyError} />);
    await userEvent.click(screen.getByRole("button", { name: "Copy to clipboard" }));
    expect(onCopy).toHaveBeenCalledWith("make flash");
    expect(onCopyError).not.toHaveBeenCalled();
  });

  it("does not say Copied when the write is rejected, and reports the error", async () => {
    stubRejectingClipboard();
    const onCopy = vi.fn();
    const onCopyError = vi.fn();
    render(<Snippet text="make flash" onCopy={onCopy} onCopyError={onCopyError} />);
    const button = screen.getByRole("button", { name: "Copy to clipboard" });
    await userEvent.click(button);
    expect(await screen.findByText("Copy failed")).toBeTruthy();
    expect(screen.queryByText("Copied")).toBeNull();
    expect(button.hasAttribute("data-copied")).toBe(false);
    expect(onCopy).not.toHaveBeenCalled();
    expect(onCopyError).toHaveBeenCalledTimes(1);
    expect(onCopyError.mock.calls[0]![0]).toBeInstanceOf(DOMException);
  });

  it("does not say Copied when there is no clipboard", async () => {
    stubMissingClipboard();
    const onCopy = vi.fn();
    const onCopyError = vi.fn();
    render(
      <Snippet
        text="make flash"
        copyFailedLabel="Could not copy"
        onCopy={onCopy}
        onCopyError={onCopyError}
      />,
    );
    const button = screen.getByRole("button", { name: "Copy to clipboard" });
    await userEvent.click(button);
    expect(await screen.findByText("Could not copy")).toBeTruthy();
    expect(screen.queryByText("Copied")).toBeNull();
    expect(button.hasAttribute("data-copied")).toBe(false);
    expect(onCopy).not.toHaveBeenCalled();
    expect(onCopyError).toHaveBeenCalledTimes(1);
  });

  it("draws the prompt but copies the bare command", async () => {
    const writeText = stubClipboard();
    render(<Snippet text="pnpm add @robomous/ui-core" />);
    expect(screen.getByText("$", { exact: false })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Copy to clipboard" }));
    expect(writeText).toHaveBeenCalledWith("pnpm add @robomous/ui-core");
    expect(screen.getByText("Copied")).toBeTruthy();
  });

  it("copies the whole command from a cut snippet, and announces it", async () => {
    const writeText = stubClipboard();
    const command = "robomous deploy --project warehouse-north --env prod --confirm";
    render(<Snippet overflow="truncate-middle" text={command} />);
    await userEvent.click(screen.getByRole("button", { name: "Copy to clipboard" }));
    expect(writeText).toHaveBeenCalledWith(command);
    expect(await screen.findByText("Copied")).toBeTruthy();
  });

  it("does not say Copied from a cut snippet when the write is rejected", async () => {
    stubRejectingClipboard();
    render(<Snippet overflow="truncate-middle" text="make flash --all" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy to clipboard" }));
    expect(await screen.findByText("Copy failed")).toBeTruthy();
    expect(screen.queryByText("Copied")).toBeNull();
  });

  it("joins a multi-line snippet with newlines, and honours copyText", async () => {
    const writeText = stubClipboard();
    const { rerender } = render(<Snippet text={["cd fleet", "make flash"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Copy to clipboard" }));
    expect(writeText).toHaveBeenLastCalledWith("cd fleet\nmake flash");
    rerender(<Snippet text="Copy install prompt" prompt={false} copyText="secret" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy to clipboard" }));
    expect(writeText).toHaveBeenLastCalledWith("secret");
  });
});

describe("CodeBlock", () => {
  const code = "const a = 1;\nconst b = 2;\nconst c = 3;";

  it("checks the copy button only after the write succeeded", async () => {
    stubClipboard();
    render(<CodeBlock code={code} filename="a.ts" />);
    const button = screen.getByRole("button", { name: "Copy code" });
    await userEvent.click(button);
    await waitFor(() => expect(button.hasAttribute("data-copied")).toBe(true));
  });

  it("does not check the copy button when the write is rejected or there is no clipboard", async () => {
    stubRejectingClipboard();
    render(<CodeBlock code={code} filename="a.ts" />);
    const button = screen.getByRole("button", { name: "Copy code" });
    await userEvent.click(button);
    expect(button.hasAttribute("data-copied")).toBe(false);

    stubMissingClipboard();
    await userEvent.click(button);
    expect(button.hasAttribute("data-copied")).toBe(false);
  });

  it("numbers lines and marks highlighted, added and removed ones", () => {
    const { container } = render(
      <CodeBlock code={code} highlightLines={[1]} addedLines={[3]} removedLines={[2]} />,
    );
    expect(container.querySelectorAll("[data-line]")).toHaveLength(3);
    expect(container.querySelector('[data-line="1"]')?.hasAttribute("data-highlighted")).toBe(true);
    expect(container.querySelector('[data-line="2"]')?.getAttribute("data-diff")).toBe("removed");
    expect(container.querySelector('[data-line="3"]')?.getAttribute("data-diff")).toBe("added");
  });

  it("copies the code without the removed lines, so a pasted diff runs", async () => {
    const writeText = stubClipboard();
    render(<CodeBlock code={code} removedLines={[2]} filename="a.ts" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenCalledWith("const a = 1;\nconst c = 3;");
  });

  it("links each line number to its line when referenceable", () => {
    const { container } = render(<CodeBlock id="snip" code={code} referenceable />);
    expect(screen.getByRole("link", { name: "Line 2" }).getAttribute("href")).toBe("#snip-L2");
    expect(container.querySelector("#snip-L2")).not.toBeNull();
  });

  it("switches between variants with tabs", async () => {
    render(
      <CodeBlock
        switcher="tabs"
        variants={[
          { label: "Python", code: "print('hi')", language: "py" },
          { label: "Bash", code: "echo hi", language: "bash" },
        ]}
      />,
    );
    expect(screen.getByText("print")).toBeTruthy();
    await userEvent.click(screen.getByRole("tab", { name: "Bash" }));
    expect(screen.getByRole("tab", { name: "Bash" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByText("print")).toBeNull();
  });
  it("is a tablist: one tab stop, arrow keys select, the code is the labelled panel", async () => {
    const user = userEvent.setup();
    render(
      <CodeBlock
        switcher="tabs"
        variants={[
          { label: "pnpm", code: "pnpm add x" },
          { label: "npm", code: "npm i x" },
          { label: "yarn", code: "yarn add x" },
        ]}
      />,
    );
    const [pnpm, npm, yarn] = screen.getAllByRole("tab");
    expect(pnpm!.tabIndex).toBe(0);
    expect(npm!.tabIndex).toBe(-1);
    expect(screen.getByRole("tabpanel", { name: "pnpm" })).toBeTruthy();

    pnpm!.focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(npm);
    expect(npm!.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel", { name: "npm" }).textContent).toContain("npm i x");

    await user.keyboard("{End}");
    expect(document.activeElement).toBe(yarn);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(pnpm);
  });
});

describe("DestructiveActionModal", () => {
  it("keeps submit disabled until the phrase is typed exactly", async () => {
    const onConfirm = vi.fn();
    render(
      <DestructiveActionModal
        defaultOpen
        title="Delete Robot"
        description="rb-07 will be removed from the fleet."
        irreversibleDescription="Deleting rb-07 cannot be undone."
        verificationPhrase="rb-07"
        verificationLabel="robot ID"
        confirmLabel="Delete Robot"
        onConfirm={onConfirm}
      />,
    );
    const submit = screen.getByRole("button", { name: "Delete Robot" }) as HTMLButtonElement;
    const input = screen.getByLabelText(/To confirm, type the robot ID/);
    expect(document.activeElement).toBe(input);
    expect(submit.disabled).toBe(true);
    await userEvent.type(input, "rb-0");
    expect(submit.disabled).toBe(true);
    await userEvent.type(input, "7{Enter}");
    expect(submit.disabled).toBe(false);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Deleting rb-07 cannot be undone.")).toBeTruthy();
  });

  it("blocks both buttons while loading, keeps them focusable, and shows the error inline", () => {
    render(
      <DestructiveActionModal
        open
        title="Revoke Key"
        description="The key stops working."
        verificationPhrase="ci-deploy"
        confirmLabel="Revoke Key"
        onConfirm={() => {}}
        loading
        error={new Error("Couldn't revoke the key. Try again.")}
      />,
    );
    // `aria-disabled`, not `disabled`: focus must not fall to <body> while loading.
    expect(screen.getByRole("button", { name: "Cancel" }).getAttribute("aria-disabled")).toBe(
      "true",
    );
    expect(screen.getByRole("alert").textContent).toBe("Couldn't revoke the key. Try again.");
  });

  // The modal has no DialogTrigger; DialogContent hands focus back to the opener (#64).
  it("hands focus back to the control that opened it, after Escape", async () => {
    const user = userEvent.setup();
    function Caller() {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Delete robot
          </button>
          <DestructiveActionModal
            open={open}
            onOpenChange={setOpen}
            title="Delete Robot"
            description="rb-07 will be removed from the fleet."
            verificationPhrase="rb-07"
            confirmLabel="Delete Robot"
            onConfirm={() => setOpen(false)}
          />
        </>
      );
    }
    render(<Caller />);
    const opener = screen.getByRole("button", { name: "Delete robot" });
    await user.click(opener);
    expect(await screen.findByRole("alertdialog")).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(document.activeElement).toBe(opener), { timeout: 500 });
  });
});

describe("ErrorMessage", () => {
  it("reads its status first even without a visible label", () => {
    render(<ErrorMessage>This email address is already in use.</ErrorMessage>);
    expect(screen.getByRole("alert").textContent).toBe(
      "Error: This email address is already in use.",
    );
  });

  it("takes a thrown Error and a message with a follow-up link", () => {
    const { rerender } = render(<ErrorMessage label="Upload" error={new Error("Too large.")} />);
    expect(screen.getByRole("alert").textContent).toBe("Upload: Too large.");
    rerender(
      <ErrorMessage error={{ message: "The request failed.", action: "Contact us", link: "/s" }} />,
    );
    expect(screen.getByRole("link", { name: "Contact us" }).getAttribute("href")).toBe("/s");
  });

  it("separates a visible label from the message with a space", () => {
    render(<ErrorMessage label="Upload" error="Too large." />);
    expect(screen.getByRole("alert").textContent).toBe("Upload: Too large.");
  });

  it("keeps an in-app link in the same tab", () => {
    render(
      <ErrorMessage error={{ message: "Failed.", action: "Open settings", link: "/settings" }} />,
    );
    const link = screen.getByRole("link", { name: "Open settings" });
    expect(link.getAttribute("target")).toBeNull();
    expect(link.getAttribute("rel")).toBeNull();
  });

  it("opens an external link in a new tab and says so", () => {
    render(
      <ErrorMessage
        error={{ message: "Failed.", action: "Status page", link: "https://example.com/status" }}
      />,
    );
    const link = screen.getByRole("link", { name: "Status page (opens in a new tab)" });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });
});

describe("LoadingDots", () => {
  it("announces the label and hides the dots", () => {
    const { container } = render(<LoadingDots>Saving</LoadingDots>);
    const root = container.querySelector('[data-slot="loading-dots"]')!;
    expect(root.getAttribute("aria-live")).toBe("polite");
    expect(root.querySelector("[aria-hidden]")?.children).toHaveLength(3);
  });
});

describe("SearchInput", () => {
  it("clears with the button and with Escape", async () => {
    const onClear = vi.fn();
    render(<SearchInput aria-label="Search robots" onClear={onClear} />);
    const input = screen.getByRole("searchbox", { name: "Search robots" }) as HTMLInputElement;
    await userEvent.type(input, "atlas");
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input.value).toBe("");
    await userEvent.type(input, "nova{Escape}");
    expect(input.value).toBe("");
    expect(onClear).toHaveBeenCalledTimes(2);
  });

  it("focuses on ⌘K when the shortcut is on", async () => {
    render(<SearchInput aria-label="Search" shortcut />);
    await userEvent.keyboard("{Meta>}k{/Meta}");
    expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  });
});

describe("ShowMore", () => {
  it("clips the content until the trigger expands it", async () => {
    render(
      <ShowMore>
        <ShowMoreContent>Long notes</ShowMoreContent>
        <ShowMoreTrigger />
      </ShowMore>,
    );
    const trigger = screen.getByRole("button", { name: "Show more" });
    const content = screen.getByText("Long notes");
    expect(trigger.getAttribute("aria-controls")).toBe(content.id);
    expect(content.getAttribute("data-state")).toBe("closed");
    await userEvent.click(trigger);
    expect(screen.getByRole("button", { name: "Show less" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(content.getAttribute("data-state")).toBe("open");
  });

  // A caller's `id` must not orphan the trigger's `aria-controls` (#103).
  it("keeps an id the caller gives the content, and the trigger follows it", () => {
    const { rerender } = render(
      <ShowMore>
        <ShowMoreContent id="mine">Long notes</ShowMoreContent>
        <ShowMoreTrigger />
      </ShowMore>,
    );
    const trigger = screen.getByRole("button", { name: "Show more" });
    const content = screen.getByText("Long notes");
    expect(content.id).toBe("mine");
    expect(trigger.getAttribute("aria-controls")).toBe("mine");
    expect(document.getElementById(trigger.getAttribute("aria-controls")!)).toBe(content);

    rerender(
      <ShowMore>
        <ShowMoreContent id="other">Long notes</ShowMoreContent>
        <ShowMoreTrigger />
      </ShowMore>,
    );
    expect(trigger.getAttribute("aria-controls")).toBe("other");

    // Dropping the id falls back to the generated one, still referenced.
    rerender(
      <ShowMore>
        <ShowMoreContent>Long notes</ShowMoreContent>
        <ShowMoreTrigger />
      </ShowMore>,
    );
    const fallback = trigger.getAttribute("aria-controls")!;
    expect(fallback).not.toBe("other");
    expect(document.getElementById(fallback)).toBe(content);
  });
});

describe("ShowMore anchoring and focus", () => {
  it("controls the region it names, reports changes and sticks while shown", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <ShowMore open={false} onOpenChange={onOpenChange}>
        <ShowMoreContent>Long notes</ShowMoreContent>
        <ShowMoreTrigger />
      </ShowMore>,
    );
    const row = () => document.querySelector('[data-slot="show-more-trigger"]')!;
    expect(row().hasAttribute("data-anchored")).toBe(false);
    await userEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    // Controlled: nothing moved until the parent says so.
    expect(screen.getByRole("button", { name: "Show more" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
    rerender(
      <ShowMore open onOpenChange={onOpenChange}>
        <ShowMoreContent>Long notes</ShowMoreContent>
        <ShowMoreTrigger />
      </ShowMore>,
    );
    expect(screen.getByRole("button", { name: "Show less" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(row().hasAttribute("data-anchored")).toBe(true);
  });

  it("starts open with defaultOpen, and `anchor={false}` leaves the control where it is", () => {
    render(
      <ShowMore defaultOpen anchor={false}>
        <ShowMoreContent>Long notes</ShowMoreContent>
        <ShowMoreTrigger />
      </ShowMore>,
    );
    expect(screen.getByRole("button", { name: "Show less" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(
      document.querySelector('[data-slot="show-more-trigger"]')!.hasAttribute("data-anchored"),
    ).toBe(false);
  });

  it("takes what lies below the fold out of the tab order, not out of the tree, and gives it back", async () => {
    // jsdom has no layout: give the region a 100px box and the links their places in it.
    const rects = new Map<string, number>([
      ["First link", 20],
      ["Hidden link", 300],
      ["Hidden stop", 340],
    ]);
    const original = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      const label = this.textContent ?? "";
      const top = rects.get(label) ?? 0;
      const isRegion = (this as HTMLElement).dataset.slot === "show-more-content";
      return {
        top: isRegion ? 0 : top,
        bottom: isRegion ? 100 : top + 20,
        height: isRegion ? 100 : 20,
        left: 0,
        right: 0,
        width: 0,
        x: 0,
        y: top,
        toJSON() {},
      } as DOMRect;
    };
    try {
      render(
        <ShowMore>
          <ShowMoreContent>
            <a href="#a">First link</a>
            <a href="#b">Hidden link</a>
            <span tabIndex={0}>Hidden stop</span>
          </ShowMoreContent>
          <ShowMoreTrigger />
        </ShowMore>,
      );
      const hidden = () => screen.getByText("Hidden link");
      const stop = () => screen.getByText("Hidden stop");
      expect(screen.getByText("First link").hasAttribute("tabindex")).toBe(false);
      expect(hidden().getAttribute("tabindex")).toBe("-1");
      expect(stop().getAttribute("tabindex")).toBe("-1");
      // Skipped by Tab, but a screen reader still finds the link and reads its text.
      expect(hidden().hasAttribute("inert")).toBe(false);
      expect(screen.getByRole("link", { name: "Hidden link" })).toBe(hidden());

      await userEvent.click(screen.getByRole("button", { name: "Show more" }));
      expect(hidden().hasAttribute("tabindex")).toBe(false);
      expect(stop().getAttribute("tabindex"), "its own tabindex comes back").toBe("0");

      await userEvent.click(screen.getByRole("button", { name: "Show less" }));
      expect(hidden().getAttribute("tabindex")).toBe("-1");
      expect(stop().getAttribute("tabindex")).toBe("-1");
    } finally {
      Element.prototype.getBoundingClientRect = original;
    }
  });
});

describe("SplitButton", () => {
  it("runs the primary action and opens the menu from a named trigger", async () => {
    const onClick = vi.fn();
    render(
      <SplitButton label="Deploy" onClick={onClick} menuLabel="More deploy options">
        <DropdownMenuItem>Deploy to preview</DropdownMenuItem>
      </SplitButton>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Deploy" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "More deploy options" }));
    expect(await screen.findByRole("menuitem", { name: "Deploy to preview" })).toBeTruthy();
  });
});

describe("SplitButton in a form", () => {
  it("submits from the primary button when asked to, and never by default", async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const { rerender } = render(
      <form onSubmit={onSubmit}>
        <SplitButton label="Save" menuLabel="More save options">
          <DropdownMenuItem>Save as draft</DropdownMenuItem>
        </SplitButton>
      </form>,
    );
    const save = screen.getByRole("button", { name: "Save" });
    expect(save.getAttribute("type")).toBe("button");
    await userEvent.click(save);
    expect(onSubmit).not.toHaveBeenCalled();

    rerender(
      <form onSubmit={onSubmit}>
        <SplitButton label="Save" menuLabel="More save options" buttonProps={{ type: "submit" }}>
          <DropdownMenuItem>Save as draft</DropdownMenuItem>
        </SplitButton>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    // The chevron is a menu trigger, never a submit.
    expect(screen.getByRole("button", { name: "More save options" }).getAttribute("type")).toBe(
      "button",
    );
  });

  it("passes other native props to the primary button only", () => {
    render(
      <SplitButton
        label="Save"
        menuLabel="More save options"
        buttonProps={{ name: "intent", value: "save", "aria-describedby": "why" }}
      >
        <DropdownMenuItem>Save as draft</DropdownMenuItem>
      </SplitButton>,
    );
    const save = screen.getByRole("button", { name: "Save" });
    expect(save.getAttribute("name")).toBe("intent");
    expect(save.getAttribute("aria-describedby")).toBe("why");
    expect(screen.getByRole("button", { name: "More save options" }).hasAttribute("name")).toBe(
      false,
    );
  });
});

describe("FilterParamsBar", () => {
  const filters = [
    {
      id: "site",
      label: "Site",
      options: [
        { value: "mty", label: "Monterrey DC-2" },
        { value: "gdl", label: "Guadalajara Hub" },
      ],
    },
    {
      id: "status",
      label: "Status",
      options: [{ value: "error", label: "Error" }],
      suggestion: "error",
    },
    {
      id: "team",
      label: "Team",
      options: [{ value: "acme", label: "Acme" }],
      readonly: true,
      note: "Set by the workspace.",
    },
  ];

  it("applies a suggestion, removes a pill, and keeps a readonly one", async () => {
    const onValuesChange = vi.fn();
    render(
      <FilterParamsBar
        filters={filters}
        defaultValues={{ site: "mty", team: "acme" }}
        onValuesChange={onValuesChange}
      />,
    );
    expect(screen.getByText("Monterrey DC-2")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Remove Team filter" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Apply Status Error" }));
    expect(onValuesChange).toHaveBeenLastCalledWith({ site: "mty", team: "acme", status: "error" });
    await userEvent.click(screen.getByRole("button", { name: "Remove Site filter" }));
    expect(screen.queryByText("Monterrey DC-2")).toBeNull();
  });

  it("picks an option from the searchable list", async () => {
    render(<FilterParamsBar filters={filters} />);
    await userEvent.click(screen.getByRole("button", { name: "Add filter" }));
    await userEvent.click(await screen.findByRole("option", { name: "Guadalajara Hub" }));
    expect(screen.getByText("Guadalajara Hub")).toBeTruthy();
  });

  it("keeps its state in the URL through useFilterParams", async () => {
    window.history.replaceState(null, "", "/runs?site=gdl&page=2");
    function Bar() {
      const [values, setValues] = useFilterParams(["site", "status"]);
      return <FilterParamsBar filters={filters} values={values} onValuesChange={setValues} />;
    }
    render(<Bar />);
    expect(screen.getByText("Guadalajara Hub")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Remove Site filter" }));
    expect(window.location.search).toBe("?page=2");
    act(() => {
      window.history.replaceState(null, "", "/runs?status=error&page=2");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.getByText("Error")).toBeTruthy();
  });
});
