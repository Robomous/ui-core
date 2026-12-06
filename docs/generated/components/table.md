# Table

> A native table in a rounded card that is also its horizontal scroller, with hairlines between rows only. The header reads quieter than the data, and a TableFrame can seat it on a muted tray under a title.

```tsx
import {
  TableFrame,
  TableFrameHeader,
  TableFrameTitle,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  TablePagination,
} from "@robomous/ui-core";
```

- **Category:** Data display
- **Built on:** native HTML
- **Source:** `src/components/table.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

Rows of data share columns and the reader compares them, such as runs, models or members.

## When not to use

For a list whose entries have no shared columns, use Item. For one record shown as a surface, use Card.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `TableFrame` | `table-frame` | The tray a table can sit in: a muted, rounded surface with an optional `TableFrameHeader` above the table, for its name on the left and a status line on the right. The tray's corner is the table's plus the tray's padding, so the two curves share a centre. A `TableFrameTitle` names the table inside it for assistive technology, unless the table carries its own label. |
| `TableFrameHeader` | `table-frame-header` | — |
| `TableFrameTitle` | `table-frame-title` | — |
| `Table` | `table-card`, `table-container`, `table` | A bordered, rounded card around a native table. The card is the scroll container too, so a wide table scrolls inside its own corners instead of taking the page with it. Rows are divided by hairlines only, the header sits on a faintly muted band and reads quieter than the data (muted ink at normal weight, an optional leading icon per column), and a badge in a cell reads at the cell's own size. While the table is wider than its card and no cell holds a control Tab reaches, the card's scroller takes a tab stop of its own, so the arrow keys can scroll it. It is a `region` named like the table: by `aria-label`, `aria-labelledby`, the title of a `TableFrame` or its `TableCaption`. Name a table that can overflow; an unnamed one is focusable but announces nothing about what it holds. |
| `TableHeader` | `table-header` | — |
| `TableBody` | `table-body` | — |
| `TableFooter` | `table-footer` | The closing band for a summary, a mirror of the header: the same faint surface, and the first cell read as the row's label in muted ink, so the figures after it carry the weight. |
| `TableHead` | `table-head` | — |
| `TableRow` | `table-row` | — |
| `TableCell` | `table-cell` | — |
| `TableCaption` | `table-caption` | — |
| `TablePagination` | `table-pagination` | The table's footer when it pages: the range on the left; on the right Rows per page, the page position in a fixed lane, and first / previous / next / last. It is a `<tfoot>`, so it sits inside the table's own frame; `colSpan` should cover every column. With one page or none (`pageCount <= 1`) it is a count only (`total` and `unit`), and `loading` swaps the range and page number for skeletons and disables the pager. The range is a polite live region, so a page change announces itself. |

## API

### TableFrame

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### TableFrameHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### TableFrameTitle

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### Table

Accepts everything `React.ComponentProps<"table">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### TableHeader

Accepts everything `React.ComponentProps<"thead">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### TableBody

Accepts everything `React.ComponentProps<"tbody">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### TableFooter

Accepts everything `React.ComponentProps<"tfoot">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### TableHead

Accepts everything `React.ComponentProps<"th">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### TableRow

Accepts everything `React.ComponentProps<"tr">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### TableCell

Accepts everything `React.ComponentProps<"td">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### TableCaption

Accepts everything `React.ComponentProps<"caption">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### TablePagination

Accepts everything `Omit<React.ComponentProps<"tfoot">, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `colSpan` | `number` | `100` | — |
| `page` (required) | `number` | — | The current page, from 1. |
| `pageCount` (required) | `number` | — | — |
| `pageSize` (required) | `number` | — | — |
| `total` (required) | `number` | — | — |
| `unit` | `string` | `"rows"` | The noun after the count when there is no pager: `3 runs`. |
| `pageSizeOptions` | `number[]` | `[10, 20, 50, 100]` | — |
| `onPageChange` | `(page: number) => void` | — | — |
| `onPageSizeChange` | `(pageSize: number) => void` | — | — |
| `loading` | `boolean` | `false` | — |
| `className` | `string` | — | — |

## Variants

None.

## State

- `TablePagination`: controlled with `page`; `onPageChange` reports changes.
- `TablePagination`: controlled with `pageSize`; `onPageSizeChange` reports changes.

## Composition

- **Behaviour from:** native HTML, no behaviour library
- **Composes:** `Button`, `ButtonGroup`, `Select`, `Skeleton`, `Tooltip`

## Guide

Demo `examples/catalog/src/demos/table/overview.tsx`:

```tsx
import {
  Badge,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableFrameHeader,
  TableFrameTitle,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";
import {
  BatteryMediumIcon,
  BotIcon,
  CalendarCheckIcon,
  TagIcon,
  UserIcon,
} from "@robomous/ui-core/icons";
import { useState } from "react";

const robots = [
  {
    id: "rb-07",
    name: "Atlas",
    state: "info",
    label: "Running",
    battery: 82,
    technician: "Tom Becker",
    seen: "4 min ago",
  },
  {
    id: "rb-12",
    name: "Kestrel",
    state: "info",
    label: "Running",
    battery: 41,
    technician: "Lucas Moreau",
    seen: "1 min ago",
  },
  {
    id: "rb-19",
    name: "Orca",
    state: "success",
    label: "Completed",
    battery: 96,
    technician: "Mateo Ruiz",
    seen: "12 min ago",
  },
  {
    id: "rb-03",
    name: "Nopal",
    state: "quiet",
    label: "Paused",
    battery: 58,
    technician: "Hannah Kim",
    seen: "3 h ago",
  },
  {
    id: "rb-22",
    name: "Heron",
    state: "info",
    label: "Running",
    battery: 67,
    technician: "Sofia Brennan",
    seen: "now",
  },
  {
    id: "rb-15",
    name: "Tule",
    state: "quiet",
    label: "Offline",
    battery: 0,
    technician: "Tom Becker",
    seen: "2 days ago",
  },
] as const;

/** A fleet monitor: `TableFrame` holds the table on a muted tray under its title and a status line; the header labels lead with icons, and status reads as a tinted badge at the cell's size. */
export default function Overview() {
  const [selected, setSelected] = useState<string[]>([]);
  const all = selected.length === robots.length;

  return (
    <TableFrame className="max-w-3xl">
      <TableFrameHeader>
        <TableFrameTitle>Fleet monitor</TableFrameTitle>
        <span className="flex items-center gap-2">
          <span aria-hidden className="size-1.5 rounded-full bg-current" />2 robots need attention
          today
        </span>
      </TableFrameHeader>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                aria-label="Select all robots"
                className="rounded-full"
                checked={all ? true : selected.length > 0 ? "indeterminate" : false}
                onCheckedChange={(checked) =>
                  setSelected(checked === true ? robots.map((robot) => robot.id) : [])
                }
              />
            </TableHead>
            <TableHead>
              <BotIcon />
              Robot
            </TableHead>
            <TableHead>
              <TagIcon />
              Status
            </TableHead>
            <TableHead>
              <BatteryMediumIcon />
              Battery
            </TableHead>
            <TableHead>
              <UserIcon />
              Technician
            </TableHead>
            <TableHead>
              <CalendarCheckIcon />
              Last seen
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {robots.map((robot) => {
            const checked = selected.includes(robot.id);
            return (
              <TableRow key={robot.id} data-state={checked ? "selected" : undefined}>
                <TableCell>
                  <Checkbox
                    aria-label={`Select ${robot.name}`}
                    className="rounded-full"
                    checked={checked}
                    onCheckedChange={(value) =>
                      setSelected((current) =>
                        value === true
                          ? [...current, robot.id]
                          : current.filter((id) => id !== robot.id),
                      )
                    }
                  />
                </TableCell>
                <TableCell>
                  {robot.name} <span className="font-mono text-muted-foreground">{robot.id}</span>
                </TableCell>
                <TableCell>
                  <Badge variant={robot.state}>{robot.label}</Badge>
                </TableCell>
                <TableCell className="tabular-nums">
                  {robot.battery > 0 ? `${robot.battery}%` : "n/a"}
                </TableCell>
                <TableCell>{robot.technician}</TableCell>
                <TableCell className="text-muted-foreground">{robot.seen}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableFrame>
  );
}
```

### Usage

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@robomous/ui-core";

export function ModelScores() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Model</TableHead>
          <TableHead className="text-right">mAP@50</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-mono">detector-v3.2</TableCell>
          <TableCell className="text-right tabular-nums">0.912</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
```

> **Note: Align numbers on both ends**
>
> Right-align a numeric column by giving its `TableHead` and every `TableCell` the same
> `text-right`, and add `tabular-nums` to the cells, so figures line up under the heading and under
> each other.

### Composition

```text
TableFrame              optional: the muted tray around the table
├─ TableFrameHeader
│  └─ TableFrameTitle   names the table inside it
└─ Table
   ├─ TableCaption
   ├─ TableHeader
   │  └─ TableRow
   │     └─ TableHead
   ├─ TableBody
   │  └─ TableRow
   │     └─ TableCell
   ├─ TableFooter
   │  └─ TableRow
   │     └─ TableCell
   └─ TablePagination   a <tfoot> of its own, in place of TableFooter
```

### Examples

#### Frame

`TableFrame` seats the table on a muted tray with a `TableFrameHeader` above it: the table's name
on the left in a `TableFrameTitle`, a status line on the right. The tray's corner is the table's
radius plus the tray's padding, so the two curves stay concentric. The title becomes the table's
accessible name on its own; an `aria-label` on the `Table` still wins. A `TableHead` takes a
leading icon as its first child, set inline before the label at 14px. A `Badge` in a cell reads at
the cell's size and weight, so a status sits level with the text beside it.

The hero above is a frame: circular checkboxes (`rounded-full` on each `Checkbox`), icons in the
header, and the last column in muted ink because it is context, not data.

#### Wide data

`Table` is its own `overflow-x-auto` frame with rounded corners, so a dataset with more columns than
the viewport scrolls inside the border instead of crushing every column to fit. Cells don't wrap
(`whitespace-nowrap`), so a long value widens its column rather than breaking in two. When the
table is wider than its frame, the frame becomes a tab stop, so a keyboard can scroll it too; a
table that fits adds no extra stop. While there are columns out of view, the side they are on fades out, and
the fade lifts as you reach that end.

Demo `examples/catalog/src/demos/table/dataset.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";

const person = (slug: string) => `/assets/people/${slug}.svg`;

const daniel = { name: "Daniel Okafor", initials: "DO", image: person("daniel-okafor") };
const mei = { name: "Mei Tanaka", initials: "MT", image: person("mei-tanaka") };

const runs = [
  {
    id: "run-0419",
    model: "detector-v3.2",
    epoch: "38 / 60",
    map: "0.712",
    loss: "0.241",
    node: "gpu-node-03",
    started: "Oct 28, 14:32",
    owner: daniel,
    state: "info",
    label: "running",
  },
  {
    id: "run-0412",
    model: "detector-v3.1",
    epoch: "60 / 60",
    map: "0.694",
    loss: "0.268",
    node: "gpu-node-01",
    started: "Oct 24, 09:10",
    owner: daniel,
    state: "success",
    label: "completed",
  },
  {
    id: "run-0409",
    model: "segmenter-v1.4",
    epoch: "12 / 40",
    map: "0.634",
    loss: "NaN",
    node: "gpu-node-02",
    started: "Oct 22, 16:45",
    owner: mei,
    state: "destructive",
    label: "diverged",
  },
] as const;

/** A realistic training-runs table: `Table` is its own bordered `overflow-x-auto` frame, so extra columns scroll inside it instead of squeezing the page. */
export default function Dataset() {
  return (
    <div className="w-full max-w-xl">
      <Table aria-label="Training runs">
        <TableHeader>
          <TableRow>
            <TableHead>Run</TableHead>
            <TableHead>Model</TableHead>
            <TableHead className="text-right">Epoch</TableHead>
            <TableHead className="text-right">mAP@50</TableHead>
            <TableHead className="text-right">Val loss</TableHead>
            <TableHead>GPU node</TableHead>
            <TableHead>Started</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead>State</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {runs.map((run) => (
            <TableRow key={run.id}>
              <TableCell className="font-mono">{run.id}</TableCell>
              <TableCell className="font-mono">{run.model}</TableCell>
              <TableCell className="text-right tabular-nums">{run.epoch}</TableCell>
              <TableCell className="text-right tabular-nums">{run.map}</TableCell>
              <TableCell className="text-right tabular-nums">{run.loss}</TableCell>
              <TableCell className="font-mono">{run.node}</TableCell>
              <TableCell className="tabular-nums">{run.started}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Avatar size="sm">
                    <AvatarImage src={run.owner.image} alt="" />
                    <AvatarFallback>{run.owner.initials}</AvatarFallback>
                  </Avatar>
                  {run.owner.name}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={run.state}>{run.label}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

#### Selectable rows

Selection is yours to hold. Set `data-state="selected"` on a `TableRow` to give it the selected
surface; a `Checkbox` in the first column drops that cell's right padding automatically. The
header checkbox shows `indeterminate` while only some rows are chosen. The count and the bulk action
above the table read the same state.

Demo `examples/catalog/src/demos/table/selectable.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";
import { DownloadIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const person = (slug: string) => `/assets/people/${slug}.svg`;

const hannah = { name: "Hannah Kim", initials: "HK", image: person("hannah-kim") };
const sofia = { name: "Sofia Brennan", initials: "SB", image: person("sofia-brennan") };
const jonas = { name: "Jonas Weber", initials: "JW", image: person("jonas-weber") };

const batches = [
  { id: "batch-0412", cover: "dock", frames: 2480, reviewer: hannah },
  { id: "batch-0413", cover: "conveyor", frames: 3120, reviewer: sofia },
  { id: "batch-0414", cover: "aisle-2", frames: 1904, reviewer: jonas },
  { id: "batch-0415", cover: "floor", frames: 2776, reviewer: hannah },
];

/** Set `data-state="selected"` on the row and it takes the selected surface; the checkbox column drops its right padding on its own. */
export default function Selectable() {
  const [selected, setSelected] = useState<string[]>(["batch-0413"]);
  const all = selected.length === batches.length;

  function toggle(id: string, checked: boolean) {
    setSelected((current) => (checked ? [...current, id] : current.filter((item) => item !== id)));
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground tabular-nums">
          {selected.length} of {batches.length} selected
        </p>
        <Button variant="outline" size="sm" disabled={selected.length === 0}>
          <DownloadIcon data-icon="inline-start" />
          Export
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                aria-label="Select all batches"
                checked={all ? true : selected.length > 0 ? "indeterminate" : false}
                onCheckedChange={(checked) =>
                  setSelected(checked === true ? batches.map((batch) => batch.id) : [])
                }
              />
            </TableHead>
            <TableHead>Batch</TableHead>
            <TableHead className="text-right">Frames</TableHead>
            <TableHead>Reviewer</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {batches.map((batch) => (
            <TableRow
              key={batch.id}
              data-state={selected.includes(batch.id) ? "selected" : undefined}
            >
              <TableCell>
                <Checkbox
                  aria-label={`Select ${batch.id}`}
                  checked={selected.includes(batch.id)}
                  onCheckedChange={(checked) => toggle(batch.id, checked === true)}
                />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <img
                    src={`/assets/frames/${batch.cover}.svg`}
                    alt=""
                    loading="lazy"
                    className="aspect-video h-8 rounded-sm object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                  />
                  <span className="font-mono">{batch.id}</span>
                </div>
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {batch.frames.toLocaleString("en-US")}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Avatar size="sm">
                    <AvatarImage src={batch.reviewer.image} alt="" />
                    <AvatarFallback>{batch.reviewer.initials}</AvatarFallback>
                  </Avatar>
                  {batch.reviewer.name}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

#### Sortable columns

The table doesn't sort for you. Put a `button` in the `TableHead`, swap the icon to show direction
(the head sizes it to 14px), and set `aria-sort` on the `th` so assistive technology knows which
column is ordered and how.

Demo `examples/catalog/src/demos/table/sortable.tsx`:

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@robomous/ui-core";
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

type Key = "model" | "map50";

const models = [
  { model: "detector-v3.2", map50: 0.712 },
  { model: "detector-v3.1", map50: 0.694 },
  { model: "segmenter-v1.4", map50: 0.634 },
  { model: "tracker-v0.9", map50: 0.681 },
];

/** The table doesn't sort for you: the header holds a button, and `aria-sort` on the `th` tells assistive technology which column is ordered. */
export default function Sortable() {
  const [sort, setSort] = useState<{ key: Key; dir: "asc" | "desc" }>({
    key: "map50",
    dir: "desc",
  });

  const rows = [...models].sort((a, b) => {
    const result = sort.key === "model" ? a.model.localeCompare(b.model) : a.map50 - b.map50;
    return sort.dir === "asc" ? result : -result;
  });

  function toggle(key: Key) {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );
  }

  function header(key: Key, label: string, align?: string) {
    const active = sort.key === key;
    const Icon = !active ? ChevronsUpDownIcon : sort.dir === "asc" ? ArrowUpIcon : ArrowDownIcon;
    return (
      <TableHead
        className={align}
        aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
      >
        <button
          type="button"
          onClick={() => toggle(key)}
          className="inline-flex items-center gap-1.5 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          {label}
          <Icon />
        </button>
      </TableHead>
    );
  }

  return (
    <div className="w-full max-w-md">
      <Table>
        <TableHeader>
          <TableRow>
            {header("model", "Model")}
            {header("map50", "mAP@50", "text-right")}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.model}>
              <TableCell className="font-mono">{row.model}</TableCell>
              <TableCell className="text-right tabular-nums">{row.map50.toFixed(3)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

#### Footer and caption

`TableFooter` closes the table with the header's band, for a total that summarises the rows above
rather than continuing them. Its first cell reads as the row's label, in muted ink, so the figures
after it carry the weight. `TableCaption` is the table's accessible name and one muted line of context,
for when a heading above would overstate it.

Demo `examples/catalog/src/demos/table/footer.tsx`:

```tsx
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";

/** `TableFooter` closes the table with a muted band for a total, and `TableCaption` names the table for assistive technology. */
export default function Footer() {
  return (
    <div className="w-full max-w-md">
      <Table>
        <TableCaption>Usage for November, billed to the Monterrey workspace.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Resource</TableHead>
            <TableHead className="text-right">Usage</TableHead>
            <TableHead className="text-right">Cost</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>GPU hours</TableCell>
            <TableCell className="text-right tabular-nums">412 h</TableCell>
            <TableCell className="text-right tabular-nums">$1,236.00</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Storage</TableCell>
            <TableCell className="text-right tabular-nums">1.8 TB</TableCell>
            <TableCell className="text-right tabular-nums">$41.40</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Inference requests</TableCell>
            <TableCell className="text-right tabular-nums">2.4M</TableCell>
            <TableCell className="text-right tabular-nums">$96.00</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>Total</TableCell>
            <TableCell className="text-right tabular-nums">$1,373.40</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}
```

#### Pagination

`TablePagination` is the footer of a table that pages: the range on the left; Rows per page, the
page position and first / previous / next / last on the right, joined in one group. Labels are
muted and figures are in full ink, all in tabular figures, so the footer doesn't shift as the
numbers change. It renders a `<tfoot>`, so give it
`colSpan` for the columns above. The range is a polite live region, so each page change announces
itself. With one page it shows a count only (`total` and `unit`).

Demo `examples/catalog/src/demos/table/pagination.tsx`:

```tsx
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TablePagination,
  TableRow,
} from "@robomous/ui-core";
import { useState } from "react";

const person = (slug: string) => `/assets/people/${slug}.svg`;

const ACTORS = [
  { name: "Sofia Brennan", initials: "SB", image: person("sofia-brennan") },
  { name: "Hannah Kim", initials: "HK", image: person("hannah-kim") },
  { name: "Daniel Okafor", initials: "DO", image: person("daniel-okafor") },
];
const ACTIONS = [
  "Exported batch to COCO",
  "Rotated an API key",
  "Approved a review",
  "Invited a member",
];
const EVENTS = Array.from({ length: 125 }, (_, i) => ({
  id: `evt-${4128 - i}`,
  actor: ACTORS[i % ACTORS.length],
  action: ACTIONS[i % ACTIONS.length],
}));

/** `TablePagination` is a `<tfoot>`: the range on the left, the pager on the right. */
export default function Pagination() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const pageCount = Math.ceil(EVENTS.length / pageSize);
  const rows = EVENTS.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="w-full max-w-2xl">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Event</TableHead>
            <TableHead>Actor</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((event) => (
            <TableRow key={event.id}>
              <TableCell className="font-mono">{event.id}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Avatar size="sm">
                    <AvatarImage src={event.actor.image} alt="" />
                    <AvatarFallback>{event.actor.initials}</AvatarFallback>
                  </Avatar>
                  {event.actor.name}
                </div>
              </TableCell>
              <TableCell>{event.action}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TablePagination
          colSpan={3}
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          total={EVENTS.length}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </Table>
    </div>
  );
}
```

#### Loading

While rows load, keep the header and the frame and fill the body with `Skeleton`s of about the
width of the real values, so the layout doesn't jump when data arrives. `loading` on
`TablePagination` swaps its range and page number for skeletons and disables the pager.

Demo `examples/catalog/src/demos/table/loading.tsx`:

```tsx
import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TablePagination,
  TableRow,
} from "@robomous/ui-core";

/** While rows load, keep the header and the frame and fill the body with skeletons; `loading` does the same for the pagination footer. */
export default function Loading() {
  return (
    <div className="w-full max-w-2xl">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Run</TableHead>
            <TableHead>Model</TableHead>
            <TableHead className="text-right">mAP@50</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 4 }, (_, index) => (
            <TableRow key={index}>
              <TableCell>
                <Skeleton className="h-4 w-20" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-28" />
              </TableCell>
              <TableCell>
                <Skeleton className="ml-auto h-4 w-10" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TablePagination loading colSpan={3} page={1} pageCount={1} pageSize={10} total={0} />
      </Table>
    </div>
  );
}
```

#### Empty state

An empty result set stays inside the table: one row spanning every column carries the message, so
the headers still tell the reader what would appear here, and a button in the cell offers the
obvious next step.

Demo `examples/catalog/src/demos/table/empty-state.tsx`:

```tsx
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";
import { CalendarPlusIcon } from "@robomous/ui-core/icons";

/** An empty result set stays inside the table: one row, spanning every column, carries the message. */
export default function EmptyState() {
  return (
    <div className="w-full max-w-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Mission</TableHead>
            <TableHead>Robot</TableHead>
            <TableHead>Zone</TableHead>
            <TableHead>Starts</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell colSpan={4} className="py-8 text-center">
              <div className="flex flex-col items-center gap-3">
                <p className="text-muted-foreground">No missions are scheduled for this site.</p>
                <Button variant="outline" size="sm">
                  <CalendarPlusIcon data-icon="inline-start" />
                  Schedule a mission
                </Button>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
```

### Guidelines

**Do**

- Set identifiers and model names in `font-mono`, and numbers in `tabular-nums`.
- Add `colSpan` to a footer or empty-state cell so it spans every column.
- Name the table with a `TableCaption` or an `aria-label` when the page has several.
- Add a visually hidden label to an icon-only column header, like `sr-only` "Actions".

**Don't**

- Don't use a table for layout; use `Item`s or a grid when the data has no columns.
- Don't pack more than one action per row; move the rest into a menu.
- Don't remove the frame's overflow to fit a wide table; let it scroll.
- Don't sort or select by styling alone: set `aria-sort` and `aria-label`s as well.

### Accessibility

A real `<table>`, so row and column headers, the caption and cell relationships come from the
platform. Sorting, selection and `aria-sort` are the call site's to add. The pager's buttons are named
(First page, Previous page…) and disabled at either end.

The frame that scrolls a wide table is a `region`, named like the table: by its `aria-label` or
`aria-labelledby`, the title of its `TableFrame`, or its `TableCaption`. While the table is wider
than the frame and no cell holds a control Tab already reaches, the frame takes a tab stop of its
own, so a keyboard can scroll it (WCAG 2.1.1); cells that are buttons, links or inputs add none.
Name every table that can overflow: an unnamed one is still focusable, but announces nothing
about what it holds.

| Key | Action |
| --- | --- |
| Tab | Moves through the controls inside the table, and onto the frame itself when the table is wider than it and holds none. |
| ArrowLeft / ArrowRight | Scrolls a focused, overflowing frame sideways. |
| Enter / Space | Activates a focused sort button or pager button, or toggles a focused checkbox. |

## Related

- [Item](item.md): A row with its own media, title, description and actions, for a list where each entry is more than one line of text.
- [Card](card.md): A bounded surface for a header, a body and a footer, all sharing one spacing scale that a single `size` prop tightens at once.
- [Pagination](pagination.md): A page-by-page control built from real anchors, not buttons, so every step works without JavaScript. `isActive` marks the current page for the eye and for assistive tech together.
