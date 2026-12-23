/**
 * The smaller components, on the behaviour a screen would silently lose.
 *
 * Deliberately not an echo of every class string: pinning the design system to
 * whatever it looked like on the day is the mistake a restyle would pay for.
 * What is asserted is roles, `aria-*`, the `data-*` a consumer styles against,
 * and the handful of layout facts a caller depends on. Button, Dialog, Field,
 * DropdownMenu, ContextMenu, Popover, Command and Drawer have their own files.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { FormEvent, JSX, MouseEvent } from "react";
import { describe, expect, it, vi } from "vitest";

import { Alert, AlertDescription, AlertTitle } from "../../src/components/alert";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentTitle,
  AttachmentTrigger,
} from "../../src/components/attachment";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "../../src/components/avatar";
import { Badge } from "../../src/components/badge";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../src/components/breadcrumb";
import { Button } from "../../src/components/button";
import { ButtonGroup, ButtonGroupText } from "../../src/components/button-group";
import { Card, CardDescription, CardFooter, CardTitle } from "../../src/components/card";
import {
  DataTable,
  DataTableContent,
  createDataTableColumnHelper,
} from "../../src/components/data-table";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../src/components/empty";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "../../src/components/item";
import { Kbd, KbdGroup } from "../../src/components/kbd";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../../src/components/pagination";
import { Progress } from "../../src/components/progress";
import { RadioGroup, RadioGroupItem } from "../../src/components/radio-group";
import { ScrollArea } from "../../src/components/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../src/components/select";
import { Spinner } from "../../src/components/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../src/components/tabs";
import { Toggle } from "../../src/components/toggle";
import { ToggleGroup, ToggleGroupItem } from "../../src/components/toggle-group";

describe("Alert and Badge", () => {
  it("announces an alert, and composes its title and description", () => {
    render(
      <Alert variant="destructive">
        <AlertTitle>Refused</AlertTitle>
        <AlertDescription>because</AlertDescription>
      </Alert>,
    );
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Refused");
    expect(alert.textContent).toContain("because");
  });

  it("announces a warning at once and an informational alert politely", () => {
    render(
      <>
        <Alert variant="warning">w</Alert>
        <Alert variant="info">i</Alert>
        <Alert variant="success">s</Alert>
      </>,
    );
    expect(screen.getByText("w").getAttribute("role")).toBe("alert");
    expect(screen.getByText("i").getAttribute("role")).toBe("status");
    expect(screen.getByText("s").getAttribute("role")).toBe("status");
  });

  it("marks a badge with its variant, so a style can be keyed on data rather than colour", () => {
    render(<Badge variant="success">done</Badge>);
    expect(screen.getByText("done").getAttribute("data-variant")).toBe("success");
    expect(screen.getByText("done").getAttribute("data-slot")).toBe("badge");
  });

  it.each(["success", "warning", "info", "destructive", "quiet"] as const)(
    "%s is a soft surface on a semantic role, never a palette step or a coloured stroke",
    (variant) => {
      render(<Badge variant={variant}>x</Badge>);
      const el = screen.getByText("x");
      expect(el.getAttribute("data-variant")).toBe(variant);
      expect(el.className).toContain("border-transparent");
      // Destructive has no surface role; it wears a tint of its own role.
      expect(el.className).toMatch(
        /\bbg-(success|warning|info)-surface\b|\bbg-destructive\/10\b|\bbg-muted\b/,
      );
      // The steps live behind the roles in styles.css; the component names none.
      expect(el.className).not.toMatch(
        // A bare border-<status>, not `aria-invalid:border-destructive`, the
        // validation ring every Badge carries.
        /\b(green|emerald|amber|sky|blue|red)-\d|(?<![\w:-])border-(success|warning|info|destructive)\b/,
      );
    },
  );
});

/**
 * The two-line option — a `multiline` prop on the trigger rather than a class
 * string composed at the call site. The claim worth a test is the one that is
 * easy to lose: the trigger shows the *same* two lines the list does, because
 * Radix renders the selected item's own children into it.
 */
describe("Select", () => {
  function pickOne(): JSX.Element {
    return (
      <Select defaultValue="a">
        <SelectTrigger data-testid="model" multiline>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">
            <span className="flex flex-col items-start">
              <span>org/model-tiny</span>
              <span className="text-xs text-muted-foreground">311.9 MB · tiny</span>
            </span>
          </SelectItem>
          <SelectItem value="b">org/model-large</SelectItem>
        </SelectContent>
      </Select>
    );
  }

  it("stacks the identifier and its meta in the closed trigger", () => {
    render(pickOne());
    const trigger = screen.getByTestId("model");
    expect(trigger.textContent).toContain("org/model-tiny");
    expect(trigger.textContent).toContain("311.9 MB · tiny");
    const meta = trigger.querySelector(".text-muted-foreground");
    expect(meta?.textContent).toBe("311.9 MB · tiny");
  });

  it("grows rather than clipping when multiline, and clamps otherwise", () => {
    render(pickOne());
    const trigger = screen.getByTestId("model");
    // `min-h-7` keeps a one-line control at the usual height and lets a
    // two-line one grow; the merge has to *replace* the fixed height and the
    // value clamp rather than stack beside them.
    expect(trigger.className).toContain("min-h-7");
    expect(trigger.className).toContain("line-clamp-none");
    expect(trigger.className).not.toContain("data-[size=default]:h-7");
    expect(trigger.className).not.toContain("line-clamp-1");
    // Room to grow is only half of it, and the half that used to be missing: the
    // trigger is `whitespace-nowrap` by default, so lifting the clamp alone left a
    // long value on one line, overflowing the box it was supposed to have grown for.
    expect(trigger.className).toContain("whitespace-normal");
    expect(trigger.className).not.toContain("whitespace-nowrap");
  });

  it("reads a wrapped value from the left, because a native button would centre it", () => {
    render(pickOne());
    expect(screen.getByTestId("model").className).toContain("text-left");
  });

  it("opens to a listbox floored at the closed control's width", async () => {
    render(pickOne());
    await userEvent.click(screen.getByTestId("model"));
    expect(await screen.findByRole("listbox")).toBeTruthy();
    const viewport = document.querySelector("[data-radix-select-viewport]") as HTMLElement;
    expect(viewport.className).toContain("min-w-(--radix-select-trigger-width)");
  });
});

describe("Card and DataTable", () => {
  it("marks a card title with its slot, for the styling that reads it", () => {
    render(
      <Card>
        <CardTitle>Classes</CardTitle>
      </Card>,
    );
    expect(screen.getByText("Classes").getAttribute("data-slot")).toBe("card-title");
  });

  it("keeps a footer's actions in the form that wraps them, with the context before them", async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <Card>
        <form className="contents" onSubmit={onSubmit}>
          <CardFooter>
            <CardDescription>Edited 2 minutes ago</CardDescription>
            <button type="submit">Save</button>
          </CardFooter>
        </form>
      </Card>,
    );
    const footer = document.querySelector('[data-slot="card-footer"]') as HTMLElement;
    expect(footer.firstElementChild?.textContent).toBe("Edited 2 minutes ago");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("keeps the table's header while the body is empty", () => {
    const column = createDataTableColumnHelper<{ name: string; state: string }>();
    const columns = column.columns([
      column.accessor("name", { header: "Name" }),
      column.accessor("state", { header: "State" }),
    ]);
    render(
      <DataTable columns={columns} data={[]} sortable={false} paginated={false}>
        <DataTableContent aria-label="Runs" />
      </DataTable>,
    );
    expect(screen.getByRole("columnheader", { name: "Name" })).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: "State" })).not.toBeNull();
  });

  it("is named by its caption, and scrolls inside its own frame", () => {
    const column = createDataTableColumnHelper<{ count: number }>();
    const columns = column.columns([column.accessor("count", { header: "Runs" })]);
    render(
      <DataTable columns={columns} data={[{ count: 4128 }]} sortable={false} paginated={false}>
        <DataTableContent caption="Runs in the last 24 hours" />
      </DataTable>,
    );
    const table = screen.getByRole("table", { name: "Runs in the last 24 hours" });
    // The frame, not the page, is what scrolls a wide table.
    expect(table.parentElement?.getAttribute("data-slot")).toBe("table-container");
  });
});

/**
 * The tab bar, asserted on what it means rather than what it looks like: the
 * roles, `aria-selected`, Radix's `data-state`, and that only the open panel is
 * in the tree at all.
 */
describe("Tabs", () => {
  function bar(): JSX.Element {
    return (
      <Tabs defaultValue="schema">
        <TabsList aria-label="Sections">
          <TabsTrigger value="schema">Schema</TabsTrigger>
          <TabsTrigger value="batches">Batches</TabsTrigger>
        </TabsList>
        <TabsContent value="schema">the classes</TabsContent>
        <TabsContent value="batches">the batches</TabsContent>
      </Tabs>
    );
  }

  it("marks the open section as the selected tab and the others as not", () => {
    render(bar());
    const [schema, batches] = screen.getAllByRole("tab");
    expect(schema.getAttribute("aria-selected")).toBe("true");
    expect(schema.dataset.state).toBe("active");
    expect(batches.getAttribute("aria-selected")).toBe("false");
    expect(batches.dataset.state).toBe("inactive");
  });

  it("moves the selection when a tab is clicked", async () => {
    render(bar());
    await userEvent.click(screen.getByRole("tab", { name: "Batches" }));
    expect(screen.getByRole("tab", { name: "Batches" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tab", { name: "Schema" }).getAttribute("aria-selected")).toBe("false");
  });

  it("keeps only the open panel in the tree, and labels the list", () => {
    render(bar());
    const panels = screen.getAllByRole("tabpanel");
    expect(panels).toHaveLength(1);
    expect(panels[0]?.textContent).toBe("the classes");
    expect(screen.getByRole("tablist").getAttribute("aria-label")).toBe("Sections");
  });

  it("is operable from the keyboard: one tab stop, arrows move within it", async () => {
    render(bar());
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Schema" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Batches" }));
    expect(screen.getByRole("tab", { name: "Batches" }).getAttribute("aria-selected")).toBe("true");
  });
});

describe("Progress", () => {
  it("reports its value to assistive technology without help from the caller", () => {
    render(<Progress value={42} aria-label="Ingest" />);
    const bar = screen.getByRole("progressbar", { name: "Ingest" });
    expect(bar.getAttribute("aria-valuenow")).toBe("42");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
    expect(bar.getAttribute("data-state")).not.toBe("indeterminate");
  });

  it("fills with the functional colour and carries a data-slot a caller can restyle from", () => {
    // No `variant`, no notion of status: completion is an amount, not a polarity.
    render(<Progress value={42} aria-label="Ingest" />);
    const fill = screen.getByRole("progressbar").firstElementChild as HTMLElement;
    expect(fill.getAttribute("data-slot")).toBe("progress-indicator");
    expect(fill.className).toContain("bg-progress");
    expect(fill.style.transform).toBe("translateX(-58%)");
  });

  it("hands its ref to the track element", () => {
    let track: HTMLDivElement | null = null;
    render(
      <Progress
        value={7}
        aria-label="Ingest"
        ref={(node) => {
          track = node;
        }}
      />,
    );
    expect(track).toBe(screen.getByRole("progressbar"));
  });
});

describe("Kbd and Spinner", () => {
  it("renders a shortcut as a <kbd>, and groups a chord into one", () => {
    render(
      <KbdGroup>
        <Kbd>Cmd</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>,
    );
    const keys = screen.getAllByText(/Cmd|K/);
    expect(keys.map((key) => key.tagName)).toEqual(["KBD", "KBD"]);
    expect(keys[0]?.getAttribute("data-slot")).toBe("kbd");
    expect(keys[0]?.parentElement?.getAttribute("data-slot")).toBe("kbd-group");
  });

  it("announces that something is in flight, rather than spinning silently", () => {
    render(<Spinner />);
    const spinner = screen.getByRole("status", { name: "Loading" });
    expect(spinner.getAttribute("data-slot")).toBe("spinner");
  });
});

/**
 * A radio group is the one control where the keyboard contract is the whole
 * component: the arrows move the selection, not just the focus, and Tab enters
 * and leaves the group as a single stop.
 */
describe("RadioGroup", () => {
  function group(): JSX.Element {
    return (
      <RadioGroup defaultValue="draft" aria-label="Visibility">
        <RadioGroupItem value="draft" aria-label="Draft" />
        <RadioGroupItem value="internal" aria-label="Internal" />
        <RadioGroupItem value="public" aria-label="Public" />
      </RadioGroup>
    );
  }

  it("checks exactly one option and reports it to assistive technology", () => {
    render(group());
    const radios = screen.getAllByRole("radio");
    expect(radios.map((radio) => radio.getAttribute("aria-checked"))).toEqual([
      "true",
      "false",
      "false",
    ]);
    expect(screen.getByRole("radiogroup", { name: "Visibility" })).not.toBeNull();
  });

  it("is one tab stop, and the arrows move the selection inside it", async () => {
    const user = userEvent.setup();
    render(group());
    // Tab enters the group at the checked option, not at the first one, and
    // leaves it in one press: three radios, one stop.
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Draft" }));

    // Press and release as two steps, because that is what a key press is.
    // Radix defers the focus move to a macrotask and decides whether to *check*
    // the newly focused radio by asking whether an arrow is still down; a
    // keydown and keyup collapsed into one tick answer no, and the selection
    // would silently stay behind while the focus ring moved on.
    await user.keyboard("{ArrowDown>}");
    await user.keyboard("{/ArrowDown}");
    const internal = screen.getByRole("radio", { name: "Internal" });
    expect(document.activeElement).toBe(internal);
    expect(internal.getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "Draft" }).getAttribute("aria-checked")).toBe("false");

    await user.tab();
    expect(screen.getByRole("radiogroup").contains(document.activeElement)).toBe(false);
  });
});

describe("Toggle and ToggleGroup", () => {
  it("reports a toggle's state as pressed, and flips it from the keyboard", async () => {
    render(<Toggle aria-label="Bold" />);
    const toggle = screen.getByRole("button", { name: "Bold" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");

    await userEvent.tab();
    await userEvent.keyboard("{ }");
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
  });

  it("keeps a single-choice group to one selected item", async () => {
    render(
      <ToggleGroup type="single" defaultValue="list" aria-label="Layout">
        <ToggleGroupItem value="list" aria-label="List" />
        <ToggleGroupItem value="grid" aria-label="Grid" />
      </ToggleGroup>,
    );
    const items = screen.getAllByRole("radio");
    expect(items.map((item) => item.getAttribute("aria-checked"))).toEqual(["true", "false"]);

    await userEvent.click(screen.getByRole("radio", { name: "Grid" }));
    expect(screen.getByRole("radio", { name: "Grid" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "List" }).getAttribute("aria-checked")).toBe("false");
  });

  it("lets a multiple-choice group hold two at once", async () => {
    render(
      <ToggleGroup type="multiple" aria-label="Marks">
        <ToggleGroupItem value="bold" aria-label="Bold" />
        <ToggleGroupItem value="italic" aria-label="Italic" />
      </ToggleGroup>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Bold" }));
    await userEvent.click(screen.getByRole("button", { name: "Italic" }));
    expect(screen.getAllByRole("button").map((item) => item.getAttribute("aria-pressed"))).toEqual([
      "true",
      "true",
    ]);
  });
});

describe("Breadcrumb and Pagination", () => {
  it("names the trail, marks the page the reader is on, and hides the separators", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/datasets">Datasets</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Batch 12</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "Datasets" }).getAttribute("href")).toBe("/datasets");
    // The last crumb is where the reader already is: announced as current, and
    // not offered as somewhere to go.
    const current = screen.getByText("Batch 12");
    expect(current.getAttribute("aria-current")).toBe("page");
    expect(current.getAttribute("aria-disabled")).toBe("true");
    const separator = document.querySelector("[data-slot=breadcrumb-separator]");
    expect(separator?.getAttribute("aria-hidden")).toBe("true");
  });

  it("does not announce the current page as an unavailable link", () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>Batch 12</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.getByText("Batch 12").getAttribute("role")).toBeNull();
  });

  it("lets a caller rename the landmark, so two of them stay apart", () => {
    render(
      <>
        <Breadcrumb aria-label="Dataset path" />
        <Pagination aria-label="Results pages" />
        <Pagination aria-label="Comments pages" />
      </>,
    );
    expect(screen.getByRole("navigation", { name: "Dataset path" })).not.toBeNull();
    expect(screen.getByRole("navigation", { name: "Results pages" })).not.toBeNull();
    expect(screen.getByRole("navigation", { name: "Comments pages" })).not.toBeNull();
  });

  it("leaves the pager's navigation role to its element", () => {
    render(<Pagination />);
    expect(screen.getByRole("navigation").getAttribute("role")).toBeNull();
  });

  it("announces what each ellipsis stands for and hides only its icon", () => {
    render(
      <>
        <BreadcrumbEllipsis />
        <PaginationEllipsis />
      </>,
    );
    for (const [text, slot] of [
      ["More", "breadcrumb-ellipsis"],
      ["More pages", "pagination-ellipsis"],
    ] as const) {
      const label = screen.getByText(text);
      expect(label.closest("[aria-hidden]")).toBeNull();
      expect(document.querySelector(`[data-slot=${slot}] svg`)?.getAttribute("aria-hidden")).toBe(
        "true",
      );
    }
  });

  it("mutes an unavailable step without taking its href away", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: MouseEvent) => event.preventDefault());
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="?page=0" disabled onClick={onClick} />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="?page=2" onClick={onClick} />
          </PaginationItem>
        </PaginationContent>
      </Pagination>,
    );
    const previous = screen.getByRole("link", { name: "Go to previous page" });
    expect(previous.getAttribute("aria-disabled")).toBe("true");
    expect(previous.getAttribute("tabindex")).toBe("-1");
    expect(previous.getAttribute("href")).toBe("?page=0");
    const next = screen.getByRole("link", { name: "Go to next page" });
    expect(next.getAttribute("aria-disabled")).toBeNull();
    expect(next.getAttribute("tabindex")).toBeNull();

    // Activating the muted link does nothing; the live one still reports its click.
    previous.focus();
    await user.keyboard("{Enter}");
    expect(onClick).not.toHaveBeenCalled();
    await user.click(next);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("names the pager, marks the current page, and keeps every step a real link", () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="?page=1" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=1" isActive={false}>
              1
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="?page=2" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="?page=3" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>,
    );

    expect(screen.getByRole("navigation", { name: "Pagination" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "Go to previous page" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "Go to next page" })).not.toBeNull();

    const current = screen.getByRole("link", { name: "2" });
    expect(current.getAttribute("aria-current")).toBe("page");
    // `data-active` is the attribute the layer's variant is keyed on, and the
    // reason that variant excludes `"false"`: an inactive link renders it too.
    expect(current.getAttribute("data-active")).toBe("true");
    expect(screen.getByRole("link", { name: "1" }).getAttribute("data-active")).toBe("false");
  });

  it("names a step by its custom label, so the visible words are in the name (WCAG 2.5.3)", () => {
    render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="?before=201" text="Newer" />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="?after=300" text="Older" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>,
    );
    expect(screen.getByRole("link", { name: "Newer" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "Older" })).not.toBeNull();
  });
});

describe("Avatar", () => {
  it("shows the fallback while the image has not loaded, which is the usual case", async () => {
    render(
      <Avatar>
        <AvatarImage src="/nobody.png" alt="Yael" />
        <AvatarFallback>YA</AvatarFallback>
      </Avatar>,
    );
    expect(await screen.findByText("YA")).toBeTruthy();
  });

  it("carries its size as data, so a stack can size its overflow count to match", () => {
    render(
      <AvatarGroup>
        <Avatar size="sm">
          <AvatarFallback>A</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarFallback>B</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>,
    );
    const avatars = document.querySelectorAll("[data-slot=avatar]");
    expect([...avatars].map((avatar) => avatar.getAttribute("data-size"))).toEqual(["sm", "sm"]);
    expect(screen.getByText("+3").getAttribute("data-slot")).toBe("avatar-group-count");
  });
});

describe("ButtonGroup, Item and Empty", () => {
  it("is a group to a screen reader, and every segment carries the slot the rounding reads", () => {
    render(
      <ButtonGroup>
        <ButtonGroupText>https://</ButtonGroupText>
        <Button>Go</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("group")).not.toBeNull();
    // The group rounds "the last child carrying a data-slot". A text segment
    // without one is invisible to that rule and loses its corner.
    expect(screen.getByText("https://").getAttribute("data-slot")).toBe("button-group-text");
  });

  it("always states its orientation, horizontal by default, like Field and ToggleGroup", () => {
    render(
      <>
        <ButtonGroup aria-label="Row">
          <Button>One</Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Column" orientation="vertical">
          <Button>Two</Button>
        </ButtonGroup>
      </>,
    );
    expect(screen.getByRole("group", { name: "Row" }).getAttribute("data-orientation")).toBe(
      "horizontal",
    );
    expect(screen.getByRole("group", { name: "Column" }).getAttribute("data-orientation")).toBe(
      "vertical",
    );
  });

  it("presents a row as a list entry with its own title, description and actions", () => {
    render(
      <ItemGroup>
        <Item>
          <ItemContent>
            <ItemTitle>batch-12.zip</ItemTitle>
            <ItemDescription>311.9 MB, uploaded today</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm">Open</Button>
          </ItemActions>
        </Item>
      </ItemGroup>,
    );
    expect(screen.getByRole("list")).not.toBeNull();
    expect(screen.getByText("batch-12.zip").getAttribute("data-slot")).toBe("item-title");
    expect(screen.getByText("311.9 MB, uploaded today").getAttribute("data-slot")).toBe(
      "item-description",
    );
    expect(screen.getByRole("button", { name: "Open" })).not.toBeNull();
  });

  it("says what is missing and what to do about it, rather than showing a blank panel", () => {
    render(
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" />
          <EmptyTitle>No batches yet</EmptyTitle>
          <EmptyDescription>Upload one to get started.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button>Upload</Button>
        </EmptyContent>
      </Empty>,
    );
    expect(screen.getByText("No batches yet").getAttribute("data-slot")).toBe("empty-title");
    expect(screen.getByText("Upload one to get started.").getAttribute("data-slot")).toBe(
      "empty-description",
    );
    expect(screen.getByRole("button", { name: "Upload" })).not.toBeNull();
  });
});

describe("Attachment", () => {
  it("carries its progress as state, which is the hook every part styles from", () => {
    render(
      <AttachmentGroup>
        <Attachment state="uploading">
          <AttachmentContent>
            <AttachmentTitle>batch-12.zip</AttachmentTitle>
            <AttachmentDescription>311.9 MB</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
        <Attachment state="error">
          <AttachmentContent>
            <AttachmentTitle>broken.zip</AttachmentTitle>
          </AttachmentContent>
        </Attachment>
      </AttachmentGroup>,
    );
    const cards = [...document.querySelectorAll("[data-slot=attachment]")];
    expect(cards.map((card) => card.getAttribute("data-state"))).toEqual(["uploading", "error"]);
  });

  it("gives the whole card a trigger that cannot submit a form by accident", () => {
    render(
      <Attachment>
        <AttachmentTrigger aria-label="Open batch-12.zip" />
        <AttachmentContent>
          <AttachmentTitle>batch-12.zip</AttachmentTitle>
        </AttachmentContent>
      </Attachment>,
    );
    const trigger = screen.getByRole("button", { name: "Open batch-12.zip" });
    expect(trigger.getAttribute("type")).toBe("button");
  });
});

describe("ScrollArea", () => {
  it("puts the content in a viewport, because that is what actually scrolls", () => {
    render(
      <ScrollArea>
        <p>Three hundred rows.</p>
      </ScrollArea>,
    );
    const viewport = document.querySelector("[data-slot=scroll-area-viewport]") as HTMLElement;
    expect(viewport).not.toBeNull();
    expect(viewport.textContent).toBe("Three hundred rows.");
    // Radix makes the viewport the scroll container; a caller who scrolls the
    // root instead gets nothing, which is why the slot is part of the contract.
    expect(viewport.closest("[data-slot=scroll-area]")).not.toBeNull();
  });
});
