/**
 * Empty's silhouette, filled by hand (#247): a file dropped on `EmptyGhost`, a record dragged onto
 * an `EmptyGhostSlot`, a key in `Empty`'s `shortcuts`, and the buttons that do the same without a
 * drag. jsdom has no drag and drop of its own, so a drop is a `drop` event carrying a
 * `DataTransfer` stand-in with the types and files a browser would give it.
 */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../../src/components/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyDragItem,
  EmptyGhost,
  EmptyGhostSlot,
  EmptyHeader,
  EmptyTitle,
} from "../../src/components/empty";
import { RECORD_TYPE } from "../../src/behaviors/empty-drop";

function transfer({ files = [], record }: { files?: File[]; record?: string }) {
  const data = new Map<string, string>();
  if (record !== undefined) {
    data.set(RECORD_TYPE, record);
    data.set("text/plain", record);
  }
  return {
    types: files.length ? ["Files"] : [...data.keys()],
    files,
    dropEffect: "none",
    effectAllowed: "all",
    getData: (type: string) => data.get(type) ?? "",
    setData: (type: string, value: string) => data.set(type, value),
  };
}

const yaml = () => new File(["name: line-south"], "line-south.yaml", { type: "" });
const text = () => new File(["notes"], "notes.txt", { type: "text/plain" });

function Projects({
  onFileDrop = vi.fn(),
  onFileReject,
}: {
  onFileDrop?: (files: File[]) => void;
  onFileReject?: (files: File[]) => void;
}) {
  const [made, setMade] = useState<string | null>(null);
  if (made)
    return (
      <div>
        <p>Project {made}</p>
        <Button onClick={() => setMade(null)}>Back to the empty state</Button>
      </div>
    );
  return (
    <Empty shortcuts={{ n: () => setMade("untitled") }}>
      <EmptyHeader>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>Drop a project's YAML here, or create one.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => setMade("untitled")}>Create project</Button>
        <input aria-label="Project name" />
      </EmptyContent>
      <EmptyGhost
        data-testid="ghost"
        shape="cards"
        accept=".yaml,.yml"
        hint="Your project, here"
        onFileDrop={(files) => {
          onFileDrop(files);
          setMade(files[0]!.name.replace(/\.ya?ml$/, ""));
        }}
        onFileReject={onFileReject}
      />
    </Empty>
  );
}

const FLEET = ["AMR-07", "AMR-12", "AGV-03"];

function Docks() {
  const [docks, setDocks] = useState<(string | null)[]>([null, null, null]);
  const free = FLEET.filter((robot) => !docks.includes(robot));
  const place = (robot: string, at = docks.indexOf(null)) =>
    at >= 0 && setDocks((d) => d.map((r, i) => (i === at ? robot : r)));
  const undo = () => {
    const last = docks.length - 1 - [...docks].reverse().findIndex(Boolean);
    if (last < docks.length) setDocks((d) => d.map((r, i) => (i === last ? null : r)));
  };
  return (
    <Empty shortcuts={{ Backspace: undo }}>
      <EmptyHeader>
        <EmptyTitle>No robots in zone C</EmptyTitle>
      </EmptyHeader>
      <EmptyContent>
        {free.map((robot) => (
          <EmptyDragItem
            key={robot}
            value={robot}
            aria-label={`Assign ${robot} to the next free dock`}
            onClick={() => place(robot)}
          >
            {robot}
          </EmptyDragItem>
        ))}
        <Button variant="outline" onClick={() => setDocks([null, null, null])}>
          Clear docks
        </Button>
      </EmptyContent>
      <EmptyGhost shape="tiles" aria-label="Docks in zone C">
        {docks.map((robot, i) => (
          <EmptyGhostSlot key={i} filled={Boolean(robot)} onRecordDrop={(value) => place(value, i)}>
            {robot ?? <span className="sr-only">free</span>}
            <span>Dock {i + 1}</span>
          </EmptyGhostSlot>
        ))}
      </EmptyGhost>
    </Empty>
  );
}

/** The text of the dock at `i` in the Docks harness. */
const dock = (i: number) =>
  within(screen.getByRole("list", { name: "Docks in zone C" })).getAllByRole("listitem")[i]
    ?.textContent ?? "";

/** Answers the reduced-motion query; the shared stub in `tests/setup.ts` matches every query. */
function motion(reduce: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        media: query,
        matches: reduce && query.includes("prefers-reduced-motion"),
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
});

describe("Empty shortcuts", () => {
  it("runs the mapped key while focus is inside, in either case", async () => {
    const user = userEvent.setup();
    render(<Projects />);
    await user.click(screen.getByRole("button", { name: "Create project" }));
    // The click created it; go back and use the key instead.
    await user.click(screen.getByRole("button", { name: "Back to the empty state" }));
    screen.getByRole("button", { name: "Create project" }).focus();
    await user.keyboard("N");
    expect(screen.getByText("Project untitled").textContent).toBeTruthy();
  });

  it("ignores the key with a modifier held, or while the reader types in a field", async () => {
    const user = userEvent.setup();
    render(<Projects />);
    screen.getByRole("button", { name: "Create project" }).focus();
    await user.keyboard("{Meta>}n{/Meta}{Control>}n{/Control}{Alt>}n{/Alt}");
    await user.click(screen.getByRole("textbox", { name: "Project name" }));
    await user.keyboard("n");
    expect((screen.getByRole("textbox", { name: "Project name" }) as HTMLInputElement).value).toBe(
      "n",
    );
    expect(screen.queryByText("Project untitled")).toBeNull();
  });

  it("is not heard from outside the empty state", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Button>Elsewhere</Button>
        <Projects />
      </>,
    );
    screen.getByRole("button", { name: "Elsewhere" }).focus();
    await user.keyboard("n");
    expect(screen.queryByText("Project untitled")).toBeNull();
  });

  it("undoes with Backspace", async () => {
    const user = userEvent.setup();
    render(<Docks />);
    await user.click(screen.getByRole("button", { name: "Assign AMR-07 to the next free dock" }));
    await user.click(screen.getByRole("button", { name: "Assign AMR-12 to the next free dock" }));
    const docks = screen.getByRole("list", { name: "Docks in zone C" });
    expect(within(docks).getAllByRole("listitem")[1]?.textContent).toContain("AMR-12");
    await user.keyboard("{Backspace}");
    expect(within(docks).getAllByRole("listitem")[1]?.textContent).toContain("free");
    expect(within(docks).getAllByRole("listitem")[0]?.textContent).toContain("AMR-07");
  });
});

describe("EmptyGhost", () => {
  it("is decorative when it draws the silhouette itself", () => {
    render(<Projects />);
    const ghost = screen.getByTestId("ghost");
    expect(ghost.querySelector('[data-slot="empty-ghost-list"]')?.hasAttribute("aria-hidden")).toBe(
      true,
    );
    expect(within(ghost).queryByRole("list")).toBeNull();
    // The hint is part of the drawing, hidden from the reading order with the rest.
    expect(screen.getByText("Your project, here").closest("[aria-hidden]")).not.toBeNull();
  });

  it("is a named list when the caller fills it with slots", () => {
    render(<Docks />);
    const docks = screen.getByRole("list", { name: "Docks in zone C" });
    expect(within(docks).getAllByRole("listitem")).toHaveLength(3);
  });

  it("takes a dropped file that matches accept", () => {
    const onFileDrop = vi.fn();
    render(<Projects onFileDrop={onFileDrop} />);
    const ghost = screen.getByTestId("ghost");
    const file = yaml();
    fireEvent.dragEnter(ghost, { dataTransfer: transfer({ files: [file] }) });
    expect(ghost?.hasAttribute("data-over")).toBe(true);
    const over = fireEvent.dragOver(ghost, { dataTransfer: transfer({ files: [file] }) });
    // A cancelled dragover is what lets the browser drop here.
    expect(over).toBe(false);
    fireEvent.drop(ghost, { dataTransfer: transfer({ files: [file] }) });
    expect(onFileDrop).toHaveBeenCalledWith([file]);
    expect(screen.getByText("Project line-south").textContent).toBeTruthy();
  });

  it("rejects a file that doesn't match accept, and says so", () => {
    const onFileDrop = vi.fn();
    const onFileReject = vi.fn();
    render(<Projects onFileDrop={onFileDrop} onFileReject={onFileReject} />);
    const ghost = screen.getByTestId("ghost");
    const file = text();
    fireEvent.dragEnter(ghost, { dataTransfer: transfer({ files: [file] }) });
    fireEvent.drop(ghost, { dataTransfer: transfer({ files: [file] }) });
    expect(onFileDrop).not.toHaveBeenCalled();
    expect(onFileReject).toHaveBeenCalledWith([file]);
    expect(ghost?.hasAttribute("data-over")).toBe(false);
    expect(screen.getByRole("status").textContent).toBe(
      "notes.txt was not added. This takes .yaml or .yml files.",
    );
    expect(screen.getByText("No projects yet").textContent).toBeTruthy();
  });

  it("ignores a drag that carries neither files nor a record", () => {
    render(<Projects />);
    const ghost = screen.getByTestId("ghost");
    const plain = { ...transfer({}), types: ["text/plain"] };
    fireEvent.dragEnter(ghost, { dataTransfer: plain });
    expect(ghost?.hasAttribute("data-over")).toBe(false);
    expect(fireEvent.dragOver(ghost, { dataTransfer: plain })).toBe(true);
  });

  it("refuses a file dropped beside it, so the browser does not leave the page", () => {
    const { unmount } = render(<Projects />);
    const beside = fireEvent.dragOver(document.body, {
      dataTransfer: transfer({ files: [yaml()] }),
    });
    expect(beside).toBe(false);
    unmount();
    expect(fireEvent.dragOver(document.body, { dataTransfer: transfer({ files: [yaml()] }) })).toBe(
      true,
    );
  });

  it("leaves a native file input on the page free to take its own drop", () => {
    render(
      <>
        <input type="file" aria-label="Attachment" />
        <Projects />
      </>,
    );
    const input = screen.getByLabelText("Attachment");
    expect(fireEvent.dragOver(input, { dataTransfer: transfer({ files: [yaml()] }) })).toBe(true);
    expect(fireEvent.drop(input, { dataTransfer: transfer({ files: [yaml()] }) })).toBe(true);
  });

  it("announces a second identical rejection too", () => {
    render(<Projects onFileReject={vi.fn()} />);
    const ghost = screen.getByTestId("ghost");
    const status = screen.getByRole("status");
    fireEvent.drop(ghost, { dataTransfer: transfer({ files: [text()] }) });
    const first = status.textContent;
    fireEvent.drop(ghost, { dataTransfer: transfer({ files: [text()] }) });
    // The region's text changes, so a screen reader speaks it again; it reads the same.
    expect(status.textContent).not.toBe(first);
    expect(status.textContent?.trim()).toBe(first);
  });

  it("runs a caller's drag handlers and still takes the drop", () => {
    const onDrop = vi.fn();
    const onDragOver = vi.fn();
    const onFileDrop = vi.fn();
    render(
      <EmptyGhost
        data-testid="ghost"
        accept=".yaml"
        onDrop={onDrop}
        onDragOver={onDragOver}
        onFileDrop={onFileDrop}
      />,
    );
    const ghost = screen.getByTestId("ghost");
    const file = yaml();
    expect(fireEvent.dragOver(ghost, { dataTransfer: transfer({ files: [file] }) })).toBe(false);
    fireEvent.drop(ghost, { dataTransfer: transfer({ files: [file] }) });
    expect(onDragOver).toHaveBeenCalledTimes(1);
    expect(onDrop).toHaveBeenCalledTimes(1);
    expect(onFileDrop).toHaveBeenCalledWith([file]);
  });
});

describe("EmptyGhostSlot and EmptyDragItem", () => {
  it("forwards a caller's ref and still pops when it fills", () => {
    const animate = vi.fn();
    HTMLElement.prototype.animate = animate as unknown as HTMLElement["animate"];
    motion(false);
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(
      <EmptyGhost shape="tiles" aria-label="Docks">
        <EmptyGhostSlot ref={ref}>Dock 1</EmptyGhostSlot>
      </EmptyGhost>,
    );
    expect(ref.current?.getAttribute("data-slot")).toBe("empty-ghost-slot");
    rerender(
      <EmptyGhost shape="tiles" aria-label="Docks">
        <EmptyGhostSlot ref={ref} filled>
          AMR-07
        </EmptyGhostSlot>
      </EmptyGhost>,
    );
    expect(animate).toHaveBeenCalledTimes(1);
  });

  it("fills a slot with the record dropped on it", () => {
    render(<Docks />);
    const slots = within(screen.getByRole("list", { name: "Docks in zone C" })).getAllByRole(
      "listitem",
    );
    const drag = transfer({ record: "AGV-03" });
    fireEvent.dragEnter(slots[2]!, { dataTransfer: drag });
    expect(slots[2]?.hasAttribute("data-over")).toBe(true);
    expect(fireEvent.dragOver(slots[2]!, { dataTransfer: drag })).toBe(false);
    fireEvent.drop(slots[2]!, { dataTransfer: drag });
    expect(slots[2]?.textContent).toContain("AGV-03");
    expect(slots[2]?.hasAttribute("data-over")).toBe(false);
    expect(
      screen.queryByRole("button", { name: "Assign AGV-03 to the next free dock" }),
    ).toBeNull();
  });

  it("does not take a record on a filled slot", async () => {
    const user = userEvent.setup();
    render(<Docks />);
    await user.click(screen.getByRole("button", { name: "Assign AMR-07 to the next free dock" }));
    const first = within(screen.getByRole("list", { name: "Docks in zone C" })).getAllByRole(
      "listitem",
    )[0]!;
    expect(fireEvent.dragOver(first, { dataTransfer: transfer({ record: "AGV-03" }) })).toBe(true);
    fireEvent.drop(first, { dataTransfer: transfer({ record: "AGV-03" }) });
    expect(first?.textContent).toContain("AMR-07");
  });

  it("carries its record when dragged", () => {
    render(<Docks />);
    const data = transfer({});
    fireEvent.dragStart(
      screen.getByRole("button", { name: "Assign AMR-07 to the next free dock" }),
      {
        dataTransfer: data,
      },
    );
    expect(data.getData(RECORD_TYPE)).toBe("AMR-07");
    expect(data.getData("text/plain")).toBe("AMR-07");
  });

  it("is a button that does what the drag does, and hands focus on when it leaves", async () => {
    const user = userEvent.setup();
    render(<Docks />);
    const first = screen.getByRole("button", { name: "Assign AMR-07 to the next free dock" });
    expect(first.getAttribute("type")).toBe("button");
    await user.click(first);
    expect(dock(0)).toContain("AMR-07");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Assign AMR-12 to the next free dock" }),
    );
    await user.keyboard("{Enter}");
    await user.keyboard("{Enter}");
    // The last record gone, focus stays in the empty state instead of falling to the page.
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Clear docks" }));
  });

  it("pops a slot into place once when it fills, and not when it mounts filled", async () => {
    const animate = vi.fn();
    HTMLElement.prototype.animate = animate as unknown as HTMLElement["animate"];
    motion(false);
    const user = userEvent.setup();
    const { unmount } = render(
      <EmptyGhost shape="tiles" aria-label="Docks">
        <EmptyGhostSlot filled>AMR-01</EmptyGhostSlot>
      </EmptyGhost>,
    );
    expect(animate).not.toHaveBeenCalled();
    unmount();
    render(<Docks />);
    await user.click(screen.getByRole("button", { name: "Assign AMR-07 to the next free dock" }));
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.calls[0]![1]).toMatchObject({ duration: 180 });
    // Filled once, it does not pop again when something else changes.
    await user.click(screen.getByRole("button", { name: "Assign AMR-12 to the next free dock" }));
    expect(animate).toHaveBeenCalledTimes(2);
    expect(animate.mock.instances.every((el, i, all) => all.indexOf(el) === i)).toBe(true);
  });

  it("appears at once under reduced motion", async () => {
    const animate = vi.fn();
    HTMLElement.prototype.animate = animate as unknown as HTMLElement["animate"];
    motion(true);
    const user = userEvent.setup();
    render(<Docks />);
    await user.click(screen.getByRole("button", { name: "Assign AMR-07 to the next free dock" }));
    expect(dock(0)).toContain("AMR-07");
    expect(animate).not.toHaveBeenCalled();
  });
});

describe("Empty stays as it was", () => {
  it("renders its parts with no drag, key or motion of its own", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Empty data-testid="empty">
        <EmptyHeader>
          <EmptyTitle>No runs yet</EmptyTitle>
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={onClick}>Start a run</Button>
        </EmptyContent>
      </Empty>,
    );
    screen.getByRole("button", { name: "Start a run" }).focus();
    await act(async () => {
      await user.keyboard("n{Backspace}");
    });
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByTestId("empty").getAttribute("data-slot")).toBe("empty");
  });
});
