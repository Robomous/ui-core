/**
 * Composer (#242): a textarea whose footer folds instead of wrapping, with Markdown formatting,
 * an always-visible count and a send action. What a screen would lose: the names, the pressed
 * state, the toolbar's one tab stop, the formats and the kept selection, the count's description
 * and its polite announcements, and the submitted text.
 */
import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
} from "../../src/components/composer";

function Note(props: Partial<React.ComponentProps<typeof Composer>> & { label?: string }) {
  const { label = "Note", ...rest } = props;
  return (
    <>
      <label htmlFor="note">{label}</label>
      <Composer maxLength={50} {...rest}>
        <ComposerTextarea id="note" />
        <ComposerFooter>
          <ComposerFormatting />
          <ComposerCount />
          <ComposerSubmit>Post note</ComposerSubmit>
        </ComposerFooter>
      </Composer>
    </>
  );
}

const textarea = () => screen.getByRole("textbox", { name: "Note" }) as HTMLTextAreaElement;
/** The accessible description: the text of every element `aria-describedby` names, in order. */
const description = (element: HTMLElement) =>
  (element.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .map((id) => document.getElementById(id)?.textContent ?? "")
    .join(" ")
    .trim();
const live = () => document.querySelector('[data-slot="composer-count"] [aria-live="polite"]')!;

/** What the browser sends before it drops text the field has no room for. */
function beforeInput(element: HTMLElement, data: string) {
  const event = new InputEvent("beforeinput", {
    inputType: "insertText",
    data,
    bubbles: true,
    cancelable: true,
  });
  act(() => {
    element.dispatchEvent(event);
  });
}

describe("Composer text", () => {
  it("is uncontrolled from defaultValue, and reports each change", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Note defaultValue="Hi" onValueChange={onValueChange} />);
    await user.type(textarea(), "!");
    expect(textarea().value).toBe("Hi!");
    expect(onValueChange).toHaveBeenLastCalledWith("Hi!");
  });

  it("is controlled by value", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = React.useState("abc");
      return (
        <>
          <Note value={value} onValueChange={setValue} />
          <output>{value}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.type(textarea(), "d");
    expect(document.querySelector("output")?.textContent).toBe("abcd");
  });

  it("holds the text to maxLength", () => {
    render(<Note />);
    expect(textarea().maxLength).toBe(50);
  });
});

describe("Composer count", () => {
  it("describes the textarea with how many characters it holds of how many", async () => {
    const user = userEvent.setup();
    render(<Note defaultValue="Hello" />);
    expect(description(textarea())).toBe("5 of 50 characters");
    await user.type(textarea(), "!");
    expect(description(textarea())).toBe("6 of 50 characters");
  });

  it("always shows the current and the maximum, with a tone near and at the limit", () => {
    const { rerender } = render(<Note value="" onValueChange={() => {}} />);
    const count = document.querySelector<HTMLElement>('[data-slot="composer-count"]')!;
    expect(count.textContent).toContain("0/50");
    expect(count.dataset.tone).toBe("ok");
    rerender(<Note value={"x".repeat(46)} onValueChange={() => {}} />);
    expect(count.textContent).toContain("46/50");
    expect(count.dataset.tone).toBe("near");
    rerender(<Note value={"x".repeat(50)} onValueChange={() => {}} />);
    expect(count.dataset.tone).toBe("limit");
  });

  it("announces the last stretch and the limit once each, not every keystroke", () => {
    const { rerender } = render(<Note value={"x".repeat(40)} onValueChange={() => {}} />);
    expect(live().textContent).toBe("");
    rerender(<Note value={"x".repeat(41)} onValueChange={() => {}} />);
    expect(live().textContent).toBe("");
    rerender(<Note value={"x".repeat(45)} onValueChange={() => {}} />);
    expect(live().textContent).toBe("5 characters left");
    rerender(<Note value={"x".repeat(46)} onValueChange={() => {}} />);
    expect(live().textContent).toBe("5 characters left");
    rerender(<Note value={"x".repeat(50)} onValueChange={() => {}} />);
    expect(live().textContent).toBe("Character limit of 50 reached");
  });

  it("announces a refused key, and pulses the ring", () => {
    const animate = vi.fn(() => ({ cancel() {} }) as unknown as Animation);
    const original = Element.prototype.animate;
    Element.prototype.animate = animate;
    const matchMedia = window.matchMedia;
    window.matchMedia = (query: string) =>
      ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }) as never;
    try {
      render(<Note defaultValue={"x".repeat(50)} />);
      beforeInput(textarea(), "y");
      expect(live().textContent).toBe("Limit of 50 characters");
      expect(animate).toHaveBeenCalledTimes(1);
      beforeInput(textarea(), "yz");
      expect(live().textContent).toBe("Limit of 50 characters: 2 characters did not fit");
      expect(animate).toHaveBeenCalledTimes(2);
    } finally {
      Element.prototype.animate = original;
      window.matchMedia = matchMedia;
    }
  });

  it("keeps the refusal's words when a paste partly fits", () => {
    const { rerender } = render(<Note value={"x".repeat(45)} onValueChange={() => {}} />);
    beforeInput(textarea(), "yyyyyyyy");
    expect(live().textContent).toBe("Limit of 50 characters: 3 characters did not fit");
    // The browser inserts what fits: the text grows to the limit right after the refusal.
    rerender(<Note value={"x".repeat(50)} onValueChange={() => {}} />);
    expect(live().textContent).toBe("Limit of 50 characters: 3 characters did not fit");
    // Removing text ends it: leaving the limit is the next thing said.
    rerender(<Note value={"x".repeat(49)} onValueChange={() => {}} />);
    expect(live().textContent).toBe("1 character left");
  });

  it("does not count text an IME is composing as refused", () => {
    render(<Note defaultValue={"x".repeat(49)} />);
    act(() => {
      textarea().dispatchEvent(
        new InputEvent("beforeinput", {
          inputType: "insertCompositionText",
          data: "にほん",
          isComposing: true,
          bubbles: true,
        }),
      );
    });
    expect(live().textContent).toBe("");
  });

  it("does not pulse under reduced motion, and still announces", () => {
    const animate = vi.fn();
    const original = Element.prototype.animate;
    Element.prototype.animate = animate as never;
    try {
      // The setup's matchMedia answers the reduced-motion query with a match.
      render(<Note defaultValue={"x".repeat(50)} />);
      beforeInput(textarea(), "y");
      expect(live().textContent).toBe("Limit of 50 characters");
      expect(animate).not.toHaveBeenCalled();
    } finally {
      Element.prototype.animate = original;
    }
  });

  it("takes its words as props", () => {
    render(
      <>
        <label htmlFor="n">Nota</label>
        <Composer maxLength={10} defaultValue="abc">
          <ComposerTextarea id="n" />
          <ComposerFooter>
            <ComposerCount countLabel={(length, max) => `${length} de ${max} caracteres`} />
          </ComposerFooter>
        </Composer>
      </>,
    );
    expect(description(screen.getByRole("textbox", { name: "Nota" }))).toBe("3 de 10 caracteres");
  });
});

describe("Composer formatting", () => {
  it("shows the tools while the Aa toggle is pressed", async () => {
    const user = userEvent.setup();
    render(<Note />);
    const toggle = screen.getByRole("button", { name: "Markdown formatting" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(screen.queryByRole("toolbar", { name: "Formatting" })).toBeNull();
    await user.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("toolbar", { name: "Formatting" })).toBeTruthy();
  });

  it("is controlled by formatting, and reports the change", async () => {
    const user = userEvent.setup();
    const onFormattingChange = vi.fn();
    render(<Note formatting onFormattingChange={onFormattingChange} />);
    expect(screen.getByRole("toolbar", { name: "Formatting" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Markdown formatting" }));
    expect(onFormattingChange).toHaveBeenCalledWith(false);
    // Controlled: the tools stay until the parent says otherwise.
    expect(screen.getByRole("toolbar", { name: "Formatting" })).toBeTruthy();
  });

  it("is one tab stop, with the arrows, Home and End between the tools", async () => {
    const user = userEvent.setup();
    render(<Note defaultFormatting />);
    const tools = screen.getAllByRole("button").filter((b) => b.closest('[role="toolbar"]'));
    expect(tools.map((b) => b.getAttribute("aria-label"))).toEqual([
      "Bold",
      "Italic",
      "Code",
      "List",
      "Link",
    ]);
    expect(tools.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    tools[0]!.focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(tools[1]);
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(tools[4]);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(tools[0]);
    await user.keyboard("{Home}{ArrowLeft}");
    expect(document.activeElement).toBe(tools[4]);
    expect(tools.filter((b) => b.tabIndex === 0)).toEqual([tools[4]]);
  });

  it("wraps the selection and keeps it selected", async () => {
    const user = userEvent.setup();
    render(<Note defaultValue="make this bold" defaultFormatting />);
    textarea().focus();
    textarea().setSelectionRange(10, 14);
    await user.click(screen.getByRole("button", { name: "Bold" }));
    expect(textarea().value).toBe("make this **bold**");
    expect(document.activeElement).toBe(textarea());
    expect([textarea().selectionStart, textarea().selectionEnd]).toEqual([12, 16]);
    // Pressed again on the same selection, it unwraps.
    await user.click(screen.getByRole("button", { name: "Bold" }));
    expect(textarea().value).toBe("make this bold");
  });

  it("formats from the keyboard with Ctrl, by the physical key", () => {
    render(<Note defaultValue="word" />);
    textarea().focus();
    textarea().setSelectionRange(0, 4);
    fireEvent.keyDown(textarea(), { key: "i", code: "KeyI", ctrlKey: true });
    expect(textarea().value).toBe("_word_");
    // A non-Latin layout sends another character for the same key.
    fireEvent.keyDown(textarea(), { key: "у", code: "KeyE", ctrlKey: true });
    expect(textarea().value).toBe("_`word`_");
    // ⌘ is not the modifier off a Mac.
    fireEvent.keyDown(textarea(), { key: "b", code: "KeyB", metaKey: true });
    expect(textarea().value).toBe("_`word`_");
  });

  it("formats with ⌘ on a Mac, and leaves Ctrl to the text field's own keys there", () => {
    const platform = vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    try {
      render(<Note defaultValue="word" />);
      textarea().focus();
      textarea().setSelectionRange(0, 4);
      fireEvent.keyDown(textarea(), { key: "e", code: "KeyE", ctrlKey: true });
      expect(textarea().value).toBe("word");
      fireEvent.keyDown(textarea(), { key: "b", code: "KeyB", metaKey: true });
      expect(textarea().value).toBe("**word**");
    } finally {
      platform.mockRestore();
    }
  });

  it("prefixes every selected line for a list, and removes the prefix the second time", async () => {
    const user = userEvent.setup();
    render(<Note defaultValue={"one\ntwo"} defaultFormatting />);
    textarea().setSelectionRange(0, 7);
    await user.click(screen.getByRole("button", { name: "List" }));
    expect(textarea().value).toBe("- one\n- two");
    textarea().setSelectionRange(0, textarea().value.length);
    await user.click(screen.getByRole("button", { name: "List" }));
    expect(textarea().value).toBe("one\ntwo");
  });

  it("puts no selection back when a controlled parent rejects the format", async () => {
    const user = userEvent.setup();
    function Rejecting() {
      const [value, setValue] = React.useState("word");
      return (
        <>
          <Note value={value} onValueChange={(next) => !next.includes("*") && setValue(next)} />
          <button type="button" onClick={() => setValue("")}>
            Clear
          </button>
        </>
      );
    }
    render(<Rejecting />);
    textarea().focus();
    textarea().setSelectionRange(0, 4);
    fireEvent.keyDown(textarea(), { key: "b", code: "KeyB", ctrlKey: true });
    expect(textarea().value).toBe("word");
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(textarea().value).toBe("");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Clear" }));
  });

  it("keeps focus on a tool pressed from the keyboard", async () => {
    const user = userEvent.setup();
    render(<Note defaultValue="word" defaultFormatting />);
    textarea().focus();
    textarea().setSelectionRange(0, 4);
    const bold = screen.getByRole("button", { name: "Bold" });
    bold.focus();
    await user.keyboard("{Enter}");
    expect(textarea().value).toBe("**word**");
    expect(document.activeElement).toBe(bold);
  });

  it("refuses a format that would pass the limit, and says so", () => {
    render(<Note defaultValue={"x".repeat(49)} />);
    textarea().setSelectionRange(0, 2);
    fireEvent.keyDown(textarea(), { key: "b", code: "KeyB", ctrlKey: true });
    expect(textarea().value).toBe("x".repeat(49));
    expect(live().textContent).toBe("Limit of 50 characters: 3 characters did not fit");
  });

  it("offers the same tools in a menu, for a narrow footer", async () => {
    const user = userEvent.setup();
    render(<Note defaultValue="word" />);
    textarea().setSelectionRange(0, 4);
    await user.click(screen.getByRole("button", { name: "Formatting" }));
    await user.click(await screen.findByRole("menuitem", { name: /Italic/ }));
    expect(textarea().value).toBe("_word_");
    expect(document.activeElement).toBe(textarea());
  });

  it("has no shortcuts without the formatting part", () => {
    render(
      <>
        <label htmlFor="plain">Note</label>
        <Composer defaultValue="word">
          <ComposerTextarea id="plain" />
        </Composer>
      </>,
    );
    textarea().setSelectionRange(0, 4);
    fireEvent.keyDown(textarea(), { key: "b", code: "KeyB", ctrlKey: true });
    expect(textarea().value).toBe("word");
  });
});

describe("Composer submit", () => {
  it("sends the text and clears an uncontrolled composer", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Note defaultValue="Robot stopped in A-14" onSubmit={onSubmit} />);
    const send = screen.getByRole("button", { name: "Post note" });
    expect(send.getAttribute("type")).toBe("button");
    await user.click(send);
    expect(onSubmit).toHaveBeenCalledWith("Robot stopped in A-14");
    expect(textarea().value).toBe("");
  });

  it("reports no change when an empty composer is submitted", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onSubmit = vi.fn();
    render(<Note onValueChange={onValueChange} onSubmit={onSubmit} />);
    await user.click(screen.getByRole("button", { name: "Post note" }));
    expect(onSubmit).toHaveBeenCalledWith("");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("keeps the text when onSubmit returns false", async () => {
    const user = userEvent.setup();
    render(<Note defaultValue="short" onSubmit={() => false} />);
    await user.click(screen.getByRole("button", { name: "Post note" }));
    expect(textarea().value).toBe("short");
  });

  it("disables the textarea and every control", () => {
    render(<Note disabled defaultFormatting />);
    expect(textarea().disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Post note" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect(
      (screen.getByRole("button", { name: "Markdown formatting" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect((screen.getByRole("button", { name: "Bold" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("names the parts with data-slot", () => {
    render(<Note />);
    for (const slot of [
      "composer",
      "composer-textarea",
      "composer-footer",
      "composer-formatting",
      "composer-count",
      "composer-submit",
    ]) {
      expect(document.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull();
    }
  });
});
