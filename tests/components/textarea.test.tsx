import { useState, type FormEvent } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Textarea } from "../../src/components/textarea";

describe("Textarea", () => {
  it("is a multi-line text box with the name its label gives it", () => {
    render(
      <>
        <label htmlFor="bio">Bio</label>
        <Textarea id="bio" />
      </>,
    );
    const box = screen.getByRole("textbox", { name: "Bio" });
    expect(box.tagName).toBe("TEXTAREA");
    expect(box.getAttribute("data-slot")).toBe("textarea");
  });

  it("takes what the reader types, and says so once per keystroke", async () => {
    const onChange = vi.fn();
    render(<Textarea aria-label="Notes" onChange={onChange} />);
    const box = screen.getByRole("textbox", { name: "Notes" }) as HTMLTextAreaElement;
    await userEvent.type(box, "ok");
    expect(box.value).toBe("ok");
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("starts from defaultValue and lets the reader change it", async () => {
    render(<Textarea aria-label="Notes" defaultValue="draft" />);
    const box = screen.getByRole("textbox", { name: "Notes" }) as HTMLTextAreaElement;
    expect(box.value).toBe("draft");
    await userEvent.type(box, "!");
    expect(box.value).toBe("draft!");
  });

  it("shows the caller's value when controlled, and moves only when the caller does", async () => {
    function Controlled({ locked }: { locked?: boolean }) {
      const [value, setValue] = useState("a");
      return (
        <Textarea
          aria-label="Notes"
          value={value}
          onChange={(event) => !locked && setValue(event.target.value)}
        />
      );
    }
    const { unmount } = render(<Controlled />);
    const box = screen.getByRole("textbox", { name: "Notes" }) as HTMLTextAreaElement;
    await userEvent.type(box, "b");
    expect(box.value).toBe("ab");
    unmount();

    render(<Controlled locked />);
    const locked = screen.getByRole("textbox", { name: "Notes" }) as HTMLTextAreaElement;
    await userEvent.type(locked, "b");
    expect(locked.value).toBe("a");
  });

  it("is skipped by Tab, and ignores typing, while disabled", async () => {
    render(
      <>
        <Textarea aria-label="Notes" disabled />
        <button type="button">Next</button>
      </>,
    );
    const box = screen.getByRole("textbox", { name: "Notes" }) as HTMLTextAreaElement;
    expect(box.disabled).toBe(true);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" }));
    await userEvent.type(box, "x");
    expect(box.value).toBe("");
  });

  it("does not accept typing while read-only, but stays a stop in the tab order", async () => {
    render(<Textarea aria-label="Notes" readOnly defaultValue="fixed" />);
    const box = screen.getByRole("textbox", { name: "Notes" }) as HTMLTextAreaElement;
    await userEvent.tab();
    expect(document.activeElement).toBe(box);
    await userEvent.keyboard("x");
    expect(box.value).toBe("fixed");
  });

  it("reports an invalid state and its description to assistive technology", () => {
    render(
      <>
        <Textarea aria-label="Notes" aria-invalid aria-describedby="why" />
        <p id="why">Notes are required.</p>
      </>,
    );
    const box = screen.getByRole("textbox", { name: "Notes" });
    expect(box.getAttribute("aria-invalid")).toBe("true");
    expect(box.getAttribute("aria-describedby")).toBe("why");
  });

  it("keeps Enter as a new line rather than submitting its form", async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Textarea aria-label="Notes" />
        <button type="submit">Send</button>
      </form>,
    );
    const box = screen.getByRole("textbox", { name: "Notes" }) as HTMLTextAreaElement;
    await userEvent.type(box, "a{Enter}b");
    expect(box.value).toBe("a\nb");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("forwards a ref to the element", () => {
    let element: HTMLTextAreaElement | null = null;
    render(
      <Textarea
        aria-label="Notes"
        ref={(node) => {
          element = node;
        }}
      />,
    );
    expect(element).toBe(screen.getByRole("textbox", { name: "Notes" }));
  });
});
