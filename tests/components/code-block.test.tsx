import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CodeBlock, type CodeBlockVariant } from "../../src/components/code-block";

const managers: CodeBlockVariant[] = [
  { label: "pnpm", code: "pnpm add x" },
  { label: "npm", code: "npm i x" },
  { label: "yarn", code: "yarn add x" },
];

function stubClipboard() {
  const writeText = vi.fn(async () => {});
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  return writeText;
}

afterEach(() => vi.restoreAllMocks());

describe("CodeBlock language tabs", () => {
  it("makes the code a tab panel that only the selected tab controls", async () => {
    render(<CodeBlock switcher="tabs" variants={managers} />);
    const panel = screen.getByRole("tabpanel", { name: "pnpm" });
    const [pnpm, npm, yarn] = screen.getAllByRole("tab");
    expect(pnpm!.getAttribute("aria-controls")).toBe(panel.id);
    // The other tabs must not claim the one panel, which is labelled by the selected tab.
    for (const other of [npm!, yarn!]) {
      expect(other.getAttribute("aria-controls")).not.toBe(panel.id);
    }

    await userEvent.click(npm!);
    const next = screen.getByRole("tabpanel", { name: "npm" });
    expect(npm!.getAttribute("aria-controls")).toBe(next.id);
    expect(pnpm!.getAttribute("aria-controls")).not.toBe(next.id);
    expect(next.textContent).toContain("npm i x");
  });

  it("keeps the code reachable by keyboard as the tabpanel", () => {
    render(<CodeBlock switcher="tabs" variants={managers} />);
    expect(screen.getByRole("tabpanel").tabIndex).toBe(0);
  });

  it("leaves a browser or system shortcut alone when it holds a modifier", async () => {
    render(<CodeBlock switcher="tabs" variants={managers} />);
    const [pnpm] = screen.getAllByRole("tab");
    pnpm!.focus();
    for (const modifier of ["altKey", "ctrlKey", "metaKey", "shiftKey"] as const) {
      // Alt+ArrowLeft is "back" in a browser; the tablist must not swallow it.
      for (const key of ["ArrowRight", "ArrowLeft", "Home", "End"]) {
        const notPrevented = fireEvent.keyDown(pnpm!, { key, [modifier]: true });
        expect(notPrevented, `${modifier}+${key} was prevented`).toBe(true);
      }
    }
    expect(pnpm!.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(pnpm);
  });

  it("takes two variants with the same label as two tabs", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <CodeBlock
        switcher="tabs"
        variants={[
          { label: "Shell", code: "echo one" },
          { label: "Shell", code: "echo two" },
        ]}
      />,
    );
    const [first, second] = screen.getAllByRole("tab", { name: "Shell" });
    expect(screen.getByRole("tabpanel").textContent).toContain("echo one");
    await userEvent.click(second!);
    expect(second!.getAttribute("aria-selected")).toBe("true");
    expect(first!.getAttribute("aria-selected")).toBe("false");
    expect(screen.getByRole("tabpanel").textContent).toContain("echo two");
    expect(error).not.toHaveBeenCalled();
  });

  it("takes duplicate labels in the select switcher without a key warning", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <CodeBlock
        variants={[
          { label: "Shell", code: "echo one" },
          { label: "Shell", code: "echo two" },
        ]}
      />,
    );
    expect(error).not.toHaveBeenCalled();
  });

  it("selects the last tab, and keeps one tab stop, when the list shrinks under the selection", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<CodeBlock switcher="tabs" variants={managers} />);
    await user.click(screen.getByRole("tab", { name: "yarn" }));
    rerender(<CodeBlock switcher="tabs" variants={managers.slice(0, 2)} />);

    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(2);
    expect(tabs.filter((tab) => tab.getAttribute("aria-selected") === "true")).toEqual([tabs[1]]);
    expect(screen.getByRole("tabpanel", { name: "npm" }).textContent).toContain("npm i x");
  });

  it("shows the last variant in the select switcher when the list shrinks under the selection", async () => {
    const user = userEvent.setup();
    const { rerender, container } = render(<CodeBlock variants={managers} />);
    await user.click(screen.getByRole("combobox", { name: "Language" }));
    await user.click(screen.getByRole("option", { name: "yarn" }));
    expect(container.textContent).toContain("yarn add x");
    rerender(<CodeBlock variants={managers.slice(0, 2)} />);
    expect(container.textContent).toContain("npm i x");
    expect(container.textContent).not.toContain("yarn add x");
    expect(screen.getByRole("combobox", { name: "Language" }).textContent).toBe("npm");
  });

  it("renders the plain block, with no empty tablist or picker, for an empty variants list", () => {
    const { container } = render(
      <CodeBlock switcher="tabs" variants={[]} code="plain" filename="a.txt" />,
    );
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.getByLabelText("a.txt source").textContent).toContain("plain");
    expect(container.textContent).toContain("plain");

    render(<CodeBlock variants={[]} code="other" filename="b.txt" />);
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("does not move or break with a single variant", async () => {
    const user = userEvent.setup();
    render(<CodeBlock switcher="tabs" variants={[managers[0]!]} />);
    const tab = screen.getByRole("tab", { name: "pnpm" });
    tab.focus();
    await user.keyboard("{ArrowRight}{ArrowLeft}{Home}{End}");
    expect(document.activeElement).toBe(tab);
    expect(tab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel", { name: "pnpm" })).toBeTruthy();
  });

  it("copies the selected variant, not the first", async () => {
    // No userEvent.setup() here: it installs its own clipboard over the stub.
    const writeText = stubClipboard();
    render(<CodeBlock switcher="tabs" variants={managers} />);
    await userEvent.click(screen.getByRole("tab", { name: "yarn" }));
    await userEvent.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenLastCalledWith("yarn add x");
  });

  it("names the code by the selected variant's filename, and the tab names the panel", async () => {
    const user = userEvent.setup();
    render(
      <CodeBlock
        switcher="tabs"
        variants={[
          { label: "TypeScript", code: "const a = 1;", filename: "a.ts" },
          { label: "Python", code: "a = 1", filename: "a.py" },
        ]}
      />,
    );
    expect(screen.getByText("a.ts")).toBeTruthy();
    await user.click(screen.getByRole("tab", { name: "Python" }));
    expect(screen.getByText("a.py")).toBeTruthy();
    expect(screen.getByRole("tabpanel", { name: "Python" })).toBeTruthy();
  });

  it("keeps the same code element mounted as the selection moves, so a scrolled block keeps its place", async () => {
    render(<CodeBlock switcher="tabs" variants={managers} />);
    const panel = screen.getByRole("tabpanel");
    await userEvent.click(screen.getByRole("tab", { name: "npm" }));
    expect(screen.getByRole("tabpanel")).toBe(panel);
  });

  it("keeps referenceable line links pointing at their lines in the tabs switcher", async () => {
    render(<CodeBlock id="snip" switcher="tabs" variants={managers} referenceable />);
    expect(screen.getByRole("link", { name: "Line 1" }).getAttribute("href")).toBe("#snip-L1");
    expect(document.getElementById("snip-L1")).not.toBeNull();
    expect(screen.getByRole("tabpanel").contains(document.getElementById("snip-L1"))).toBe(true);
  });

  it("selects as the arrows move, wraps, and Home and End jump", async () => {
    const user = userEvent.setup();
    render(<CodeBlock switcher="tabs" variants={managers} />);
    const [pnpm, npm, yarn] = screen.getAllByRole("tab");
    pnpm!.focus();
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(yarn);
    expect(yarn!.getAttribute("aria-selected")).toBe("true");
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(pnpm);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(npm);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(pnpm);
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(yarn);
  });
});
