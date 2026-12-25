/**
 * The scrolling regions a component renders, ScrollArea's viewport, AttachmentGroup's row, Snippet's
 * text and DataTable's card, on what a keyboard needs of them (WCAG 2.1.1): a region that overflows takes a tab stop and a name,
 * and one that does not, or whose content Tab already reaches, takes none. jsdom has no layout, so
 * `scrollHeight` and `scrollWidth` are stubbed to say whether the content overflows. Arrow keys
 * scrolling a focused region is the browser's own behaviour, held by
 * `tests/browser/scroll-regions.spec.ts`.
 */

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Attachment,
  AttachmentContent,
  AttachmentGroup,
  AttachmentTitle,
  AttachmentTrigger,
} from "../../src/components/attachment";
import { ScrollArea } from "../../src/components/scroll-area";
import { Snippet } from "../../src/components/snippet";
import {
  DataTable,
  DataTableContent,
  DataTableFrame,
  DataTableFrameHeader,
  DataTableFrameTitle,
  createDataTableColumnHelper,
} from "../../src/components/data-table";

/** Makes every element report `content` of scrollable length inside a box of 100. */
function overflow(content: { height?: number; width?: number }) {
  const state = { height: content.height ?? 100, width: content.width ?? 100 };
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(100);
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(100);
  vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(() => state.height);
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(() => state.width);
  return state;
}

afterEach(() => vi.restoreAllMocks());

describe("ScrollArea as a keyboard scroll region", () => {
  it("is a named region that Tab reaches while its content overflows", async () => {
    overflow({ height: 500 });
    render(
      <>
        <button type="button">Before</button>
        <ScrollArea aria-label="Checkpoints">
          <p>Twenty-four rows.</p>
        </ScrollArea>
      </>,
    );
    const region = screen.getByRole("region", { name: "Checkpoints" });
    expect(region.getAttribute("data-slot")).toBe("scroll-area-viewport");

    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(region);
  });

  it("can be named by another element", () => {
    overflow({ height: 500 });
    render(
      <>
        <h2 id="title">Frames</h2>
        <ScrollArea aria-labelledby="title">
          <p>Rows.</p>
        </ScrollArea>
      </>,
    );
    expect(screen.getByRole("region", { name: "Frames" })).not.toBeNull();
  });

  it("moves the name from the root to the viewport, the element that takes focus", () => {
    render(
      <ScrollArea aria-label="Checkpoints">
        <p>Rows.</p>
      </ScrollArea>,
    );
    expect(document.querySelector("[data-slot=scroll-area]")?.hasAttribute("aria-label")).toBe(
      false,
    );
  });

  it("takes no tab stop when the content fits", async () => {
    overflow({});
    render(
      <ScrollArea aria-label="Checkpoints">
        <p>One row.</p>
      </ScrollArea>,
    );
    const region = screen.getByRole("region", { name: "Checkpoints" });
    expect(region.hasAttribute("tabindex")).toBe(false);

    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });

  it("takes no extra stop when what it holds is already reachable by Tab", async () => {
    overflow({ height: 500 });
    render(
      <ScrollArea aria-label="Frames">
        <button type="button">Reorder first frame</button>
        <button type="button" tabIndex={-1}>
          Not tabbable
        </button>
        <button type="button" disabled>
          Disabled
        </button>
      </ScrollArea>,
    );
    expect(screen.getByRole("region", { name: "Frames" }).hasAttribute("tabindex")).toBe(false);

    await userEvent.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Reorder first frame" }),
    );
  });

  it("is focusable but not a region while it has no name", async () => {
    overflow({ height: 500 });
    render(
      <ScrollArea>
        <p>Rows.</p>
      </ScrollArea>,
    );
    const viewport = document.querySelector("[data-slot=scroll-area-viewport]") as HTMLElement;
    expect(viewport.getAttribute("role")).toBeNull();
    await waitFor(() => expect(viewport.tabIndex).toBe(0));
  });

  it("follows the content: a stop appears when it grows and goes when a button arrives", async () => {
    const size = overflow({});
    const { rerender } = render(
      <ScrollArea aria-label="Log">
        <p>One line.</p>
      </ScrollArea>,
    );
    const region = screen.getByRole("region", { name: "Log" });
    expect(region.hasAttribute("tabindex")).toBe(false);

    size.height = 500;
    rerender(
      <ScrollArea aria-label="Log">
        <p>One line.</p>
        <p>Another line.</p>
      </ScrollArea>,
    );
    await waitFor(() => expect(region.tabIndex).toBe(0));

    rerender(
      <ScrollArea aria-label="Log">
        <p>One line.</p>
        <button type="button">Clear</button>
      </ScrollArea>,
    );
    await waitFor(() => expect(region.hasAttribute("tabindex")).toBe(false));
  });
});

const batch = (
  <Attachment>
    <AttachmentContent>
      <AttachmentTitle>telemetry.csv</AttachmentTitle>
    </AttachmentContent>
  </Attachment>
);

describe("AttachmentGroup as a keyboard scroll region", () => {
  it("is a named region that Tab reaches while the row overflows", async () => {
    overflow({ width: 800 });
    render(
      <AttachmentGroup aria-label="Files to upload" style={{ overflowX: "auto" }}>
        {batch}
      </AttachmentGroup>,
    );
    const region = screen.getByRole("region", { name: "Files to upload" });

    await userEvent.tab();
    expect(document.activeElement).toBe(region);
  });

  it("takes no tab stop when the row fits", () => {
    overflow({});
    render(
      <AttachmentGroup aria-label="Files to upload" style={{ overflowX: "auto" }}>
        {batch}
      </AttachmentGroup>,
    );
    expect(screen.getByRole("region", { name: "Files to upload" }).hasAttribute("tabindex")).toBe(
      false,
    );
  });

  it("takes no extra stop when its attachments are already buttons", async () => {
    overflow({ width: 800 });
    render(
      <AttachmentGroup aria-label="Files to upload" style={{ overflowX: "auto" }}>
        <Attachment>
          <AttachmentContent>
            <AttachmentTitle>telemetry.csv</AttachmentTitle>
          </AttachmentContent>
          <AttachmentTrigger>
            <span className="sr-only">Open telemetry.csv</span>
          </AttachmentTrigger>
        </Attachment>
      </AttachmentGroup>,
    );
    expect(screen.getByRole("region", { name: "Files to upload" }).hasAttribute("tabindex")).toBe(
      false,
    );

    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Open telemetry.csv" }));
  });

  it("still forwards a ref to the row", () => {
    overflow({});
    const ref = { current: null as HTMLDivElement | null };
    render(<AttachmentGroup ref={ref}>{batch}</AttachmentGroup>);
    expect(ref.current?.getAttribute("data-slot")).toBe("attachment-group");
  });
});

describe("Snippet as a keyboard scroll region", () => {
  const pre = () => document.querySelector("pre") as HTMLElement;

  it("is a named region that Tab reaches, before the copy button, while the command overflows", async () => {
    overflow({ width: 800 });
    render(<Snippet text="robomous robots register rb-07 --site monterrey-dc-2" />);
    const region = screen.getByRole("region", { name: "Command" });
    expect(region).toBe(pre());

    await userEvent.tab();
    expect(document.activeElement).toBe(region);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Copy to clipboard" }));
  });

  it("takes the name the caller gives it, or the element that labels it", () => {
    overflow({ width: 800 });
    const { rerender } = render(<Snippet text="pnpm add @robomous/ui-core" aria-label="Install" />);
    expect(screen.getByRole("region", { name: "Install" })).toBe(pre());

    rerender(
      <>
        <h3 id="step">Register the robot</h3>
        <Snippet text="pnpm add @robomous/ui-core" aria-labelledby="step" />
      </>,
    );
    expect(screen.getByRole("region", { name: "Register the robot" })).toBe(pre());
    // The name belongs to the scrolling text, not to the container around it and the button.
    expect(document.querySelector("[data-slot=snippet]")?.hasAttribute("aria-label")).toBe(false);
  });

  it("is plain text, with no stop, role or name, while the command fits", async () => {
    overflow({});
    render(<Snippet text="pnpm add @robomous/ui-core" />);
    expect(screen.queryByRole("region")).toBeNull();
    expect(pre().hasAttribute("tabindex")).toBe(false);
    expect(pre().hasAttribute("aria-label")).toBe(false);

    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Copy to clipboard" }));
  });

  it("follows the content: the stop appears when a line is added past the box", async () => {
    const size = overflow({});
    const { rerender } = render(<Snippet text="ls" />);
    expect(screen.queryByRole("region")).toBeNull();

    size.width = 800;
    rerender(<Snippet text={["ls", "ls --all --long --human-readable --sort=time"]} />);
    await waitFor(() => expect(screen.getByRole("region", { name: "Command" }).tabIndex).toBe(0));
  });
});

describe('Snippet overflow="truncate-middle"', () => {
  const long =
    "robomous deploy --project warehouse-north --env prod --flow pick-route-v3 --confirm";

  it("keeps the whole command in the page, with no scroll region and no stop of its own", async () => {
    overflow({ width: 800 });
    render(<Snippet overflow="truncate-middle" text={long} />);
    expect(screen.queryByRole("region")).toBeNull();
    expect(document.querySelector("pre")?.textContent).toBe(`$ ${long}`);

    await userEvent.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Show the full command" }),
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Copy to clipboard" }));
  });

  it("opens and closes in place, and says so through aria-expanded", async () => {
    overflow({ width: 800 });
    render(<Snippet overflow="truncate-middle" text={long} />);
    const open = screen.getByRole("button", { name: "Show the full command" });
    expect(open.getAttribute("aria-expanded")).toBe("false");
    const text = document.querySelector("pre") as HTMLElement;
    expect(open.getAttribute("aria-controls")).toBe(text.id);
    expect(text.hasAttribute("data-wrapped")).toBe(false);

    await userEvent.click(open);
    // The name is constant; the state is aria-expanded's (APG disclosure).
    const close = screen.getByRole("button", { name: "Show the full command" });
    expect(close).toBe(open);
    expect(close.getAttribute("aria-expanded")).toBe("true");
    expect(text.hasAttribute("data-wrapped")).toBe(true);

    await userEvent.click(close);
    expect(
      screen.getByRole("button", { name: "Show the full command" }).getAttribute("aria-expanded"),
    ).toBe("false");
    expect(text.hasAttribute("data-wrapped")).toBe(false);
  });

  it("names the expand button by the label the caller gives it", () => {
    overflow({ width: 800 });
    render(
      <Snippet overflow="truncate-middle" text={long} expandLabel="Mostrar el comando completo" />,
    );
    expect(screen.getByRole("button", { name: "Mostrar el comando completo" })).toBeTruthy();
  });

  it("keeps the expand button, and focus on it, when collapsing leaves nothing cut", async () => {
    const size = overflow({ width: 800 });
    render(<Snippet overflow="truncate-middle" text={long} />);
    const button = screen.getByRole("button", { name: "Show the full command" });
    await userEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");

    // The container is wider now: once collapsed, no line is cut, so nothing needs the button.
    size.width = 100;
    await userEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.isConnected, "the pressed button was not unmounted").toBe(true);
    expect(document.activeElement).toBe(button);

    // Focus leaves, and the button has no reason left to stay.
    await userEvent.tab();
    expect(screen.queryByRole("button", { name: "Show the full command" })).toBeNull();
  });

  it("has no expand button while no line is cut", () => {
    overflow({});
    render(<Snippet overflow="truncate-middle" text="robomous login" />);
    expect(screen.queryByRole("button", { name: "Show the full command" })).toBeNull();
    expect(screen.getByRole("button", { name: "Copy to clipboard" })).toBeTruthy();
  });

  it("leaves the default alone: it still scrolls, as a named region", () => {
    overflow({ width: 800 });
    render(<Snippet text={long} />);
    expect(screen.getByRole("region", { name: "Command" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Show the full command" })).toBeNull();
  });
});

type Run = { id: string };
const runColumn = createDataTableColumnHelper<Run>();
/** One column of text: nothing in the table that Tab reaches. */
const TEXT = runColumn.columns([runColumn.accessor("id", { header: "Run" })]);
/** The same column, each cell a button. */
const BUTTONS = runColumn.columns([
  runColumn.accessor("id", {
    header: "Run",
    cell: (info) => <button type="button">Open {info.getValue()}</button>,
  }),
]);
const RUNS: Run[] = [{ id: "dep-2291" }];

/** A table the reader only reads: no sort button in its header, every row on one page. */
function Runs({
  columns = TEXT,
  ...props
}: React.ComponentProps<typeof DataTableContent> & { columns?: typeof TEXT }) {
  return (
    <DataTable columns={columns} data={RUNS} sortable={false} paginated={false}>
      <DataTableContent {...props} />
    </DataTable>
  );
}

describe("DataTable as a keyboard scroll region", () => {
  it("is a named region that Tab reaches while the table is wider than its card", async () => {
    overflow({ width: 900 });
    render(<Runs aria-label="runs" />);
    const region = screen.getByRole("region", { name: "runs" });
    expect(region.getAttribute("data-slot")).toBe("table-container");

    await userEvent.tab();
    expect(document.activeElement).toBe(region);
  });

  it("adds no tab stop when a cell holds a button, and is still a named region", async () => {
    overflow({ width: 900 });
    render(<Runs aria-label="runs" columns={BUTTONS} />);
    expect(screen.getByRole("region", { name: "runs" }).hasAttribute("tabindex")).toBe(false);

    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Open dep-2291" }));
  });

  it("is named by its frame's title", () => {
    overflow({ width: 900 });
    render(
      <DataTable columns={TEXT} data={RUNS} sortable={false} paginated={false}>
        <DataTableFrame>
          <DataTableFrameHeader>
            <DataTableFrameTitle>Fleet monitor</DataTableFrameTitle>
          </DataTableFrameHeader>
          <DataTableContent />
        </DataTableFrame>
      </DataTable>,
    );
    expect(screen.getByRole("region", { name: "Fleet monitor" })).not.toBeNull();
  });

  it("can be named by another element", () => {
    overflow({ width: 900 });
    render(
      <>
        <h2 id="heading">Runs</h2>
        <Runs aria-labelledby="heading" />
      </>,
    );
    expect(screen.getByRole("region", { name: "Runs" })).not.toBeNull();
  });

  it("is named by its caption", () => {
    overflow({ width: 900 });
    render(<Runs caption="Usage for November" />);
    expect(screen.getByRole("region", { name: "Usage for November" })).not.toBeNull();
    expect(screen.getByRole("table", { name: "Usage for November" })).not.toBeNull();
  });

  it("takes no tab stop when the table fits", async () => {
    overflow({});
    render(<Runs aria-label="runs" />);
    expect(screen.getByRole("region", { name: "runs" }).hasAttribute("tabindex")).toBe(false);

    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });

  it("is not a region while it has no name", () => {
    overflow({ width: 900 });
    render(<Runs />);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("follows the content: a button arriving takes the stop away", async () => {
    overflow({ width: 900 });
    const { rerender } = render(<Runs aria-label="runs" />);
    const region = screen.getByRole("region", { name: "runs" });
    await waitFor(() => expect(region.tabIndex).toBe(0));

    rerender(<Runs aria-label="runs" columns={BUTTONS} />);
    await waitFor(() => expect(region.hasAttribute("tabindex")).toBe(false));
  });

  it("marks itself scrolled while it is scrolled from its start, either way round", () => {
    overflow({ width: 900 });
    render(<Runs aria-label="runs" />);
    const region = screen.getByRole("region", { name: "runs" });
    expect(region.hasAttribute("data-scrolled")).toBe(false);
    region.scrollLeft = 40;
    region.dispatchEvent(new Event("scroll"));
    expect(region.hasAttribute("data-scrolled")).toBe(true);
    region.scrollLeft = 0;
    region.dispatchEvent(new Event("scroll"));
    expect(region.hasAttribute("data-scrolled")).toBe(false);
    // A right-to-left page scrolls to negative offsets.
    region.scrollLeft = -40;
    region.dispatchEvent(new Event("scroll"));
    expect(region.hasAttribute("data-scrolled")).toBe(true);
  });
});
