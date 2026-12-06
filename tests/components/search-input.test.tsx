import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { SearchInput } from "../../src/components/search-input";

/** Dispatch ⌘K on the document and return the event, to see whether anything claimed it. */
function pressCommandK() {
  const event = new KeyboardEvent("keydown", {
    key: "k",
    metaKey: true,
    bubbles: true,
    cancelable: true,
  });
  document.dispatchEvent(event);
  return event;
}

describe("SearchInput: clearing", () => {
  it("clears with the button, keeps focus in the field and reports onClear and onValueChange", async () => {
    const onClear = vi.fn();
    const onValueChange = vi.fn();
    render(<SearchInput aria-label="Search" onClear={onClear} onValueChange={onValueChange} />);
    const input = screen.getByRole("searchbox", { name: "Search" }) as HTMLInputElement;
    await userEvent.type(input, "atlas");
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input.value).toBe("");
    expect(document.activeElement).toBe(input);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  it("clears a controlled value through onValueChange and leaves the text to the parent", async () => {
    const onValueChange = vi.fn();
    render(<SearchInput aria-label="Search" value="atlas" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onValueChange).toHaveBeenCalledWith("");
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("atlas");
  });

  it("starts from defaultValue", () => {
    render(<SearchInput aria-label="Search" defaultValue="orca" />);
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("orca");
    expect(screen.getByRole("button", { name: "Clear search" })).toBeTruthy();
  });
});

describe("SearchInput: Escape", () => {
  it("clears a non-empty field and claims the key", () => {
    const onClear = vi.fn();
    render(<SearchInput aria-label="Search" defaultValue="atlas" onClear={onClear} />);
    const input = screen.getByRole("searchbox") as HTMLInputElement;
    input.focus();
    const notPrevented = fireEvent.keyDown(input, { key: "Escape" });
    expect(notPrevented).toBe(false);
    expect(input.value).toBe("");
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("leaves Escape alone on an empty field so a containing dialog can close", () => {
    const onClear = vi.fn();
    const outer = vi.fn();
    render(
      <div onKeyDown={outer}>
        <SearchInput aria-label="Search" onClear={onClear} />
      </div>,
    );
    const input = screen.getByRole("searchbox");
    input.focus();
    const notPrevented = fireEvent.keyDown(input, { key: "Escape" });
    expect(notPrevented).toBe(true);
    expect(outer).toHaveBeenCalledTimes(1);
    expect(onClear).not.toHaveBeenCalled();
  });

  it("still clears when something upstream already prevented Escape, as a Dialog does to stay open", () => {
    render(
      <div data-testid="layer">
        <SearchInput aria-label="Search" defaultValue="atlas" />
      </div>,
    );
    screen.getByTestId("layer").addEventListener("keydown", (event) => event.preventDefault(), {
      capture: true,
    });
    const input = screen.getByRole("searchbox") as HTMLInputElement;
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input.value).toBe("");
  });

  it("does nothing when the consumer's onKeyDown prevents the event", () => {
    render(
      <SearchInput
        aria-label="Search"
        defaultValue="atlas"
        onKeyDown={(event) => event.preventDefault()}
      />,
    );
    const input = screen.getByRole("searchbox") as HTMLInputElement;
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input.value).toBe("atlas");
  });
});

describe("SearchInput: readOnly", () => {
  it("shows no clear button and ignores Escape, so the value cannot change", () => {
    const onClear = vi.fn();
    const onValueChange = vi.fn();
    render(
      <SearchInput
        aria-label="Search"
        readOnly
        defaultValue="atlas"
        onClear={onClear}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("searchbox") as HTMLInputElement;
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
    input.focus();
    const notPrevented = fireEvent.keyDown(input, { key: "Escape" });
    expect(notPrevented).toBe(true);
    expect(input.value).toBe("atlas");
    expect(input.readOnly).toBe(true);
    expect(onClear).not.toHaveBeenCalled();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("still takes the shortcut, since a read-only field can be focused", () => {
    render(<SearchInput aria-label="Search" readOnly shortcut />);
    pressCommandK();
    expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  });
});

describe("SearchInput: disabled", () => {
  it("shows no clear button even with text, and does not bind the shortcut", () => {
    render(<SearchInput aria-label="Search" disabled shortcut defaultValue="atlas" />);
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
    expect((screen.getByRole("searchbox") as HTMLInputElement).disabled).toBe(true);
    expect(pressCommandK().defaultPrevented).toBe(false);
  });

  it("binds the shortcut once it is enabled", () => {
    const { rerender } = render(<SearchInput aria-label="Search" disabled shortcut />);
    expect(pressCommandK().defaultPrevented).toBe(false);
    rerender(<SearchInput aria-label="Search" shortcut />);
    expect(pressCommandK().defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  });
});

describe("SearchInput: ref", () => {
  it("forwards an object ref to the input", () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<SearchInput aria-label="Search" ref={ref} />);
    expect(ref.current).toBe(screen.getByRole("searchbox"));
  });

  it("forwards a callback ref to the input and releases it on unmount", () => {
    const ref = vi.fn();
    const { unmount } = render(<SearchInput aria-label="Search" ref={ref} />);
    expect(ref).toHaveBeenCalledWith(screen.getByRole("searchbox"));
    unmount();
    expect(ref).toHaveBeenLastCalledWith(null);
  });

  it("still returns focus to the field after clearing when a ref is passed", async () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<SearchInput aria-label="Search" ref={ref} defaultValue="atlas" />);
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(document.activeElement).toBe(ref.current);
  });

  it("still takes the shortcut when a ref is passed", () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<SearchInput aria-label="Search" ref={ref} shortcut />);
    pressCommandK();
    expect(document.activeElement).toBe(ref.current);
  });
});

describe("SearchInput: shortcut", () => {
  it("accepts Ctrl+K as well as ⌘K", () => {
    render(<SearchInput aria-label="Search" shortcut />);
    const event = new KeyboardEvent("keydown", { key: "K", ctrlKey: true, cancelable: true });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  });

  it("leaves the key alone without the shortcut", () => {
    render(<SearchInput aria-label="Search" />);
    expect(pressCommandK().defaultPrevented).toBe(false);
    expect(document.activeElement).not.toBe(screen.getByRole("searchbox"));
  });

  it("shows the keys while empty and swaps them for the clear button once there is text", async () => {
    render(<SearchInput aria-label="Search" shortcut />);
    expect(screen.getByText("K")).toBeTruthy();
    await userEvent.type(screen.getByRole("searchbox"), "a");
    expect(screen.queryByText("K")).toBeNull();
    expect(screen.getByRole("button", { name: "Clear search" })).toBeTruthy();
  });

  describe("with several fields", () => {
    it("is owned by the most recently mounted enabled field", () => {
      render(
        <>
          <SearchInput aria-label="First" shortcut />
          <SearchInput aria-label="Second" shortcut />
        </>,
      );
      const event = pressCommandK();
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(screen.getByRole("searchbox", { name: "Second" }));
    });

    it("passes ownership back when the owner unmounts", () => {
      const { rerender } = render(
        <>
          <SearchInput aria-label="First" shortcut />
          <SearchInput aria-label="Second" shortcut />
        </>,
      );
      rerender(<SearchInput aria-label="First" shortcut />);
      pressCommandK();
      expect(document.activeElement).toBe(screen.getByRole("searchbox", { name: "First" }));
    });

    it("skips a disabled field and one without the shortcut", () => {
      render(
        <>
          <SearchInput aria-label="First" shortcut />
          <SearchInput aria-label="Second" shortcut disabled />
          <SearchInput aria-label="Third" />
        </>,
      );
      pressCommandK();
      expect(document.activeElement).toBe(screen.getByRole("searchbox", { name: "First" }));
    });

    it("gives the key to a field that is enabled later, as the newest", () => {
      const { rerender } = render(
        <>
          <SearchInput aria-label="First" shortcut />
          <SearchInput aria-label="Second" shortcut disabled />
        </>,
      );
      rerender(
        <>
          <SearchInput aria-label="First" shortcut />
          <SearchInput aria-label="Second" shortcut />
        </>,
      );
      pressCommandK();
      expect(document.activeElement).toBe(screen.getByRole("searchbox", { name: "Second" }));
    });
  });
});

describe("SearchInput: name", () => {
  it("is named by aria-label", () => {
    render(<SearchInput aria-label="Search robots" placeholder="Find…" />);
    expect(screen.getByRole("searchbox", { name: "Search robots" })).toBeTruthy();
  });

  it("is named by a label element", () => {
    render(
      <>
        <label htmlFor="q">Robots</label>
        <SearchInput id="q" />
      </>,
    );
    expect(screen.getByRole("searchbox", { name: "Robots" })).toBeTruthy();
  });

  it("adds no name of its own: the placeholder is a hint and the caller names the field", () => {
    render(<SearchInput />);
    const input = screen.getByRole("searchbox");
    expect(input.getAttribute("placeholder")).toBe("Search…");
    expect(input.hasAttribute("aria-label")).toBe(false);
    expect(input.hasAttribute("aria-labelledby")).toBe(false);
  });

  it("is named by aria-labelledby", () => {
    render(
      <>
        <h2 id="title">Fleet</h2>
        <SearchInput aria-labelledby="title" />
      </>,
    );
    expect(screen.getByRole("searchbox", { name: "Fleet" })).toBeTruthy();
  });

  it("marks the field busy while loading", () => {
    render(<SearchInput aria-label="Search" loading />);
    expect(screen.getByRole("searchbox").getAttribute("aria-busy")).toBe("true");
  });
});
