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
    // The code's name belongs to it only while it scrolls; "CodeBlock as a scroll region" holds it.
    expect(container.querySelector("pre")?.textContent).toContain("plain");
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

/** Makes every element report `width` of scrollable length inside a box of 100. */
function overflow(width: number) {
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(100);
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(100);
  vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(100);
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(width);
}

describe("CodeBlock as a scroll region", () => {
  const pre = (container: HTMLElement) => container.querySelector("pre")!;

  it("is plain text, with no name, role or tab stop, while the code fits", () => {
    const { container } = render(<CodeBlock code="const a = 1;" filename="a.ts" />);
    expect(pre(container).hasAttribute("aria-label")).toBe(false);
    expect(pre(container).hasAttribute("role")).toBe(false);
    expect(pre(container).hasAttribute("tabindex")).toBe(false);
  });

  it("is a named region with a tab stop while it overflows", async () => {
    overflow(500);
    render(
      <>
        <button type="button">Before</button>
        <CodeBlock code="const a = 1;" filename="a.ts" />
      </>,
    );
    const region = screen.getByRole("region", { name: "a.ts source" });
    expect(region.tagName).toBe("PRE");
    expect(region.tabIndex).toBe(0);
    await userEvent.tab(); // Before
    await userEvent.tab(); // the copy button
    await userEvent.tab();
    expect(document.activeElement).toBe(region);
  });

  it("names an anonymous block that overflows 'Code'", () => {
    overflow(500);
    render(<CodeBlock code="const a = 1;" />);
    expect(screen.getByRole("region", { name: "Code" })).toBeTruthy();
  });

  it("gives the select switcher's block the same region", () => {
    overflow(500);
    render(<CodeBlock variants={managers} />);
    expect(screen.getByRole("region", { name: "Code" })).toBeTruthy();
  });

  it("takes no stop of its own when its line-number links already are tab stops", () => {
    overflow(500);
    const { container } = render(<CodeBlock code="a\nb" referenceable />);
    expect(pre(container).hasAttribute("tabindex")).toBe(false);
    expect(pre(container).hasAttribute("aria-label")).toBe(false);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("keeps a tab panel focusable, and named by its tab, whether or not it overflows", () => {
    const { rerender } = render(<CodeBlock switcher="tabs" variants={managers} />);
    expect(screen.getByRole("tabpanel", { name: "pnpm" }).tabIndex).toBe(0);
    overflow(500);
    rerender(<CodeBlock switcher="tabs" variants={managers} referenceable />);
    const panel = screen.getByRole("tabpanel", { name: "pnpm" });
    expect(panel.tabIndex).toBe(0);
    expect(panel.hasAttribute("aria-label")).toBe(false);
  });

  it("never puts an aria-label on a pre without a role", () => {
    for (const element of [
      <CodeBlock key="1" code="a" />,
      <CodeBlock key="2" code="a" filename="a.ts" referenceable />,
      <CodeBlock key="3" variants={managers} />,
      <CodeBlock key="4" variants={managers} switcher="tabs" />,
    ]) {
      for (const width of [100, 500]) {
        vi.restoreAllMocks();
        overflow(width);
        const { container, unmount } = render(element);
        const named = pre(container);
        expect(
          !named.hasAttribute("aria-label") || named.hasAttribute("role"),
          `${width}: a named pre needs a role`,
        ).toBe(true);
        unmount();
      }
    }
  });
});

describe("CodeBlock figcaption", () => {
  const cases: Record<string, React.ReactElement> = {
    "a filename": <CodeBlock code="a" filename="a.ts" />,
    "the select switcher": <CodeBlock variants={managers} />,
    "tabs without a header": <CodeBlock variants={managers} switcher="tabs" />,
    "tabs with a filename": (
      <CodeBlock
        switcher="tabs"
        variants={[
          { label: "TypeScript", code: "a", filename: "a.ts" },
          { label: "Python", code: "b", filename: "a.py" },
        ]}
      />
    ),
    "tabs with actions": (
      <CodeBlock variants={managers} switcher="tabs" actions={<button type="button">Run</button>} />
    ),
    "no header": <CodeBlock code="a" />,
  };

  for (const [name, element] of Object.entries(cases)) {
    it(`is the first or last child of the figure: ${name}`, () => {
      const { container } = render(element);
      const figure = container.querySelector("figure")!;
      const captions = figure.querySelectorAll("figcaption");
      expect(captions.length).toBeLessThanOrEqual(1);
      for (const caption of captions) {
        expect(caption.parentElement).toBe(figure);
        expect(caption === figure.firstElementChild || caption === figure.lastElementChild).toBe(
          true,
        );
      }
    });
  }

  it("still draws the tab row above the filename row, and tabs to the copy button after it", async () => {
    const user = userEvent.setup();
    render(
      <CodeBlock
        switcher="tabs"
        variants={[
          { label: "TypeScript", code: "a", filename: "a.ts" },
          { label: "Python", code: "b", filename: "a.py" },
        ]}
      />,
    );
    const tab = screen.getByRole("tab", { name: "TypeScript" });
    const filename = screen.getByText("a.ts");
    expect(tab.compareDocumentPosition(filename) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await user.tab();
    expect(document.activeElement).toBe(tab);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Copy code" }));
  });
});

describe("CodeBlock copy announcement", () => {
  const status = (container: HTMLElement) =>
    container.querySelector<HTMLElement>('figure > [aria-live="polite"]')!;

  it("has an empty polite live region before anything is copied", () => {
    const { container } = render(<CodeBlock code="a" filename="a.ts" />);
    expect(status(container).textContent).toBe("");
  });

  it("announces Copied after a copy that worked", async () => {
    stubClipboard();
    const { container } = render(<CodeBlock code="a" filename="a.ts" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy code" }));
    expect(await screen.findByText("Copied")).toBe(status(container));
    expect(screen.queryByText("Copy failed")).toBeNull();
  });

  it("announces Copy failed, never Copied, when the write is rejected", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: vi.fn(async () => Promise.reject(new DOMException("no", "NotAllowedError"))),
      },
      configurable: true,
    });
    const { container } = render(<CodeBlock code="a" filename="a.ts" />);
    const button = screen.getByRole("button", { name: "Copy code" });
    await userEvent.click(button);
    expect(await screen.findByText("Copy failed")).toBe(status(container));
    expect(screen.queryByText("Copied")).toBeNull();
    expect(button.hasAttribute("data-copied")).toBe(false);
  });

  it("announces Copy failed when there is no clipboard", async () => {
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    render(<CodeBlock code="a" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy code" }));
    expect(await screen.findByText("Copy failed")).toBeTruthy();
    expect(screen.queryByText("Copied")).toBeNull();
  });

  it("takes the announcements in another language", async () => {
    stubClipboard();
    render(<CodeBlock code="a" copiedLabel="Copiado" copyFailedLabel="No se pudo copiar" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy code" }));
    expect(await screen.findByText("Copiado")).toBeTruthy();
  });

  it("announces a copy from the floating button of a block with no header", async () => {
    stubClipboard();
    render(<CodeBlock code="a" />);
    await userEvent.click(screen.getByRole("button", { name: "Copy code" }));
    expect(await screen.findByText("Copied")).toBeTruthy();
  });
});

describe("CodeBlock highlighter", () => {
  /** The coloured spans of a block, as `first class: text` pairs in reading order. */
  function spans(container: HTMLElement) {
    return Array.from(container.querySelectorAll("[data-line] .whitespace-pre > span")).map(
      (span) => `${span.className.split(" ")[0]}: ${span.textContent}`,
    );
  }

  it("colours comments, strings, numbers, keywords, calls and tags the way it always has", () => {
    const { container } = render(
      <CodeBlock
        language="tsx"
        code={"const n = 42; // note\nrun(\"a b\", `c`, 'd');\n<Panel.Item /> /* x */"}
      />,
    );
    expect(spans(container)).toEqual([
      "text-pink-700: const",
      "text-sky-700: 42",
      "text-muted-foreground: // note",
      "text-violet-700: run",
      'text-emerald-700: "a b"',
      "text-emerald-700: `c`",
      "text-emerald-700: 'd'",
      "text-sky-700: <Panel.Item",
      "text-muted-foreground: /* x */",
    ]);
  });

  it("takes # as the comment in a hash language and // in the others", () => {
    const hash = render(<CodeBlock language="py" code={"x = 1 # a\ny = 2 // b"} />);
    expect(spans(hash.container)).toEqual([
      "text-sky-700: 1",
      "text-muted-foreground: # a",
      "text-sky-700: 2",
    ]);
    const slash = render(<CodeBlock language="ts" code={"x = 1 # a\ny = 2 // b"} />);
    expect(spans(slash.container)).toEqual([
      "text-sky-700: 1",
      "text-sky-700: 2",
      "text-muted-foreground: // b",
    ]);
  });

  it("does not build a pattern per line", () => {
    const NativeRegExp = RegExp;
    const patternsBuilt = (lines: number) => {
      const construct = vi.spyOn(globalThis, "RegExp").mockImplementation(function (
        pattern: string | RegExp,
        flags?: string,
      ) {
        return new NativeRegExp(pattern, flags);
      } as unknown as typeof RegExp);
      const code = Array.from({ length: lines }, () => "const a = 1;").join("\n");
      const { unmount } = render(<CodeBlock language="ts" code={code} />);
      const count = construct.mock.calls.length;
      unmount();
      construct.mockRestore();
      return count;
    };
    patternsBuilt(1); // anything built on first use is built here
    expect(patternsBuilt(200)).toBe(patternsBuilt(2));
  });
});
