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
| `TableFrame` | `table-frame` | The tray a table can sit in: a muted, rounded surface with an optional `TableFrameHeader` above the table, for its name on the left and a status line on the right. The table's card keeps a surface's corner and the tray's is that plus the tray's 8px padding (16px at the default radii), so the two curves share a centre: the one corner derived from what it holds. A `TableFrameTitle` names the table inside it for assistive technology, unless the table carries its own label. |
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
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TableFrameHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TableFrameTitle

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### Table

Accepts everything `React.ComponentProps<"table">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `footer` | `React.ReactNode` | — | What closes the card below the table, outside its horizontal scroller, so it stays in view however far the table is scrolled sideways: DataTable's pager. |
| `stickyStart` | `boolean` | `false` | The table pins columns to its start edge (DataTable's checkbox and first data column). The scroller then fades only its end, and marks itself `data-scrolled` while it is scrolled away from its start, so a pinned column can draw the edge its content slides under. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TableHeader

Accepts everything `React.ComponentProps<"thead">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TableBody

Accepts everything `React.ComponentProps<"tbody">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TableFooter

Accepts everything `React.ComponentProps<"tfoot">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TableHead

Accepts everything `React.ComponentProps<"th">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TableRow

Accepts everything `React.ComponentProps<"tr">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TableCell

Accepts everything `React.ComponentProps<"td">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TableCaption

Accepts everything `React.ComponentProps<"caption">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### TablePagination

Accepts everything `Omit<React.ComponentProps<"tfoot">, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `colSpan` | `number` | `100` | How many columns the footer cell spans; it should cover every column of the table. |
| `page` (required) | `number` | — | The current page, from 1. |
| `pageCount` (required) | `number` | — | How many pages there are. With one or none the footer is a count only, with no pager. |
| `pageSize` (required) | `number` | — | How many rows a page holds; it is the selected value of the rows-per-page select. |
| `total` (required) | `number` | — | How many rows there are across every page, for the range (`11–20 of 125`) and the count. |
| `unit` | `string` | `"rows"` | The noun after the count when there is no pager: `3 runs`. |
| `pageSizeOptions` | `number[]` | `[10, 20, 50, 100]` | The choices in the rows-per-page select; `pageSize` should be one of them. |
| `onPageChange` | `(page: number) => void` | — | Runs with the page the reader asked for (from 1) when a pager button is pressed. |
| `onPageSizeChange` | `(pageSize: number) => void` | — | Runs with the new page size when the reader picks one. The page it lands on is yours to set. |
| `loading` | `boolean` | `false` | The count is still loading: the range and the page number become skeletons and the pager is disabled, so the reader cannot page toward a total that is not known yet. |
| `rowsPerPageLabel` | `string` | `"Rows per page"` | The words beside the rows-per-page select, and its accessible name. |
| `pageLabel` | `string` | `"Page"` | The word before the page position (`Page 2 of 13`). |
| `ofLabel` | `string` | `"of"` | The word between a position and its total, in the range and in the page position. |
| `paginationLabel` | `string` | `"Pagination"` | The accessible name of the group of four pager buttons. |
| `firstPageLabel` | `string` | `"First page"` | The name, and tooltip, of the button that goes to the first page. |
| `previousPageLabel` | `string` | `"Previous page"` | The name, and tooltip, of the button that goes to the previous page. |
| `nextPageLabel` | `string` | `"Next page"` | The name, and tooltip, of the button that goes to the next page. |
| `lastPageLabel` | `string` | `"Last page"` | The name, and tooltip, of the button that goes to the last page. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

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
import { CalendarCheckIcon, MailIcon, TagIcon, UserIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const people = [
  {
    id: "1",
    name: "Alex Morgan",
    email: "alex.morgan@example.com",
    state: "info",
    label: "Active",
  },
  { id: "2", name: "Sam Rivera", email: "sam.rivera@example.com", state: "quiet", label: "Away" },
  { id: "3", name: "Jordan Lee", email: "jordan.lee@example.com", state: "success", label: "Done" },
  { id: "4", name: "Casey Kim", email: "casey.kim@example.com", state: "info", label: "Active" },
] as const;

/** `TableFrame` seats the table on a muted tray under its title; header icons, a tinted `Badge` and a muted last column. */
export default function Overview() {
  const [selected, setSelected] = useState<string[]>([]);
  const all = selected.length === people.length;

  return (
    <TableFrame className="max-w-3xl">
      <TableFrameHeader>
        <TableFrameTitle>Members</TableFrameTitle>
        <span>{selected.length} selected</span>
      </TableFrameHeader>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                aria-label="Select all"
                checked={all ? true : selected.length > 0 ? "indeterminate" : false}
                onCheckedChange={(checked) =>
                  setSelected(checked === true ? people.map((person) => person.id) : [])
                }
              />
            </TableHead>
            <TableHead>
              <UserIcon />
              Name
            </TableHead>
            <TableHead>
              <TagIcon />
              Status
            </TableHead>
            <TableHead>
              <MailIcon />
              Email
            </TableHead>
            <TableHead>
              <CalendarCheckIcon />
              Last seen
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {people.map((person) => {
            const checked = selected.includes(person.id);
            return (
              <TableRow key={person.id} data-state={checked ? "selected" : undefined}>
                <TableCell>
                  <Checkbox
                    aria-label={`Select ${person.name}`}
                    checked={checked}
                    onCheckedChange={(value) =>
                      setSelected((current) =>
                        value === true
                          ? [...current, person.id]
                          : current.filter((id) => id !== person.id),
                      )
                    }
                  />
                </TableCell>
                <TableCell>{person.name}</TableCell>
                <TableCell>
                  <Badge variant={person.state}>{person.label}</Badge>
                </TableCell>
                <TableCell>{person.email}</TableCell>
                <TableCell className="text-muted-foreground">Today, 10:30 AM</TableCell>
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
on the left in a `TableFrameTitle`, a status line on the right. The table's card keeps a surface's
corner and the tray's is that plus the tray's padding, so the two curves stay concentric. The
title becomes the table's accessible name on its own; an `aria-label` on the `Table` still wins. A
`TableHead` takes a leading icon as its first child, set inline before the label at 14px. A `Badge`
in a cell reads at the cell's size and weight, so a status sits level with the text beside it.

The hero above is a frame: a checkbox on each row, icons in the header, and the last column in
muted ink because it is context, not data.

#### Wide data

`Table` is its own `overflow-x-auto` frame with rounded corners, so a dataset with more columns than
the viewport scrolls inside the border instead of crushing every column to fit. Cells don't wrap
(`whitespace-nowrap`), so a long value widens its column rather than breaking in two. When the
table is wider than its frame, the frame becomes a tab stop, so a keyboard can scroll it too; a
table that fits adds no extra stop. While there are columns out of view, the side they are on fades out, and
the fade lifts as you reach that end.

Demo `examples/catalog/src/demos/table/dataset.tsx`:

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@robomous/ui-core";

const rows = [
  ["1", "Item 1", "alex.morgan@example.com", "Admin", "Team A", "Mexico City", "Jan 12", "Mar 3"],
  ["2", "Item 2", "sam.rivera@example.com", "Editor", "Team B", "Monterrey", "Feb 4", "Mar 9"],
  ["3", "Item 3", "jordan.lee@example.com", "Viewer", "Team A", "Guadalajara", "Feb 20", "Mar 14"],
];

/** `Table` is its own `overflow-x-auto` frame, so extra columns scroll inside it instead of squeezing the page. */
export default function Dataset() {
  return (
    <div className="w-full max-w-xl">
      <Table aria-label="Wide table">
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Team</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(([id, ...cells]) => (
            <TableRow key={id}>
              <TableCell className="font-mono">{id}</TableCell>
              {cells.map((cell) => (
                <TableCell key={cell}>{cell}</TableCell>
              ))}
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
  Button,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";
import { useState } from "react";

const rows = [
  { id: "1", name: "Item 1", role: "Admin" },
  { id: "2", name: "Item 2", role: "Editor" },
  { id: "3", name: "Item 3", role: "Viewer" },
  { id: "4", name: "Item 4", role: "Viewer" },
];

/** Set `data-state="selected"` on the row and it takes the selected surface; the header checkbox goes indeterminate. */
export default function Selectable() {
  const [selected, setSelected] = useState<string[]>(["2"]);
  const all = selected.length === rows.length;

  function toggle(id: string, checked: boolean) {
    setSelected((current) => (checked ? [...current, id] : current.filter((item) => item !== id)));
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground tabular-nums">
          {selected.length} of {rows.length} selected
        </p>
        <Button variant="outline" size="sm" disabled={selected.length === 0}>
          Delete
        </Button>
      </div>
      <Table aria-label="Items">
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                aria-label="Select all"
                checked={all ? true : selected.length > 0 ? "indeterminate" : false}
                onCheckedChange={(checked) =>
                  setSelected(checked === true ? rows.map((row) => row.id) : [])
                }
              />
            </TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id} data-state={selected.includes(row.id) ? "selected" : undefined}>
              <TableCell>
                <Checkbox
                  aria-label={`Select ${row.name}`}
                  checked={selected.includes(row.id)}
                  onCheckedChange={(checked) => toggle(row.id, checked === true)}
                />
              </TableCell>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.role}</TableCell>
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

type Key = "name" | "score";

const items = [
  { name: "Item 1", score: 72 },
  { name: "Item 2", score: 94 },
  { name: "Item 3", score: 61 },
  { name: "Item 4", score: 85 },
];

/** The table doesn't sort for you: the header holds a button, and `aria-sort` on the `th` tells assistive technology which column is ordered. */
export default function Sortable() {
  const [sort, setSort] = useState<{ key: Key; dir: "asc" | "desc" }>({
    key: "score",
    dir: "desc",
  });

  const rows = [...items].sort((a, b) => {
    const result = sort.key === "name" ? a.name.localeCompare(b.name) : a.score - b.score;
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
          className="inline-flex items-center gap-1.5 rounded-sm outline-none hover:text-foreground focus-visible:focus-ring"
        >
          {label}
          <Icon />
        </button>
      </TableHead>
    );
  }

  return (
    <div className="w-full max-w-md">
      <Table aria-label="Items">
        <TableHeader>
          <TableRow>
            {header("name", "Name")}
            {header("score", "Score", "text-right")}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.name}>
              <TableCell>{row.name}</TableCell>
              <TableCell className="text-right tabular-nums">{row.score}</TableCell>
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
        <TableCaption>Items in the current order.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead className="text-right">Qty</TableHead>
            <TableHead className="text-right">Price</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Item 1</TableCell>
            <TableCell className="text-right tabular-nums">2</TableCell>
            <TableCell className="text-right tabular-nums">$20.00</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Item 2</TableCell>
            <TableCell className="text-right tabular-nums">1</TableCell>
            <TableCell className="text-right tabular-nums">$15.50</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Item 3</TableCell>
            <TableCell className="text-right tabular-nums">4</TableCell>
            <TableCell className="text-right tabular-nums">$32.00</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>Total</TableCell>
            <TableCell className="text-right tabular-nums">$67.50</TableCell>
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TablePagination,
  TableRow,
} from "@robomous/ui-core";
import { useState } from "react";

const ITEMS = Array.from({ length: 45 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }));

/** `TablePagination` is a `<tfoot>`: the range on the left, the pager on the right. */
export default function Pagination() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const pageCount = Math.ceil(ITEMS.length / pageSize);
  const rows = ITEMS.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="w-full max-w-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-mono">{item.id}</TableCell>
              <TableCell>{item.name}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TablePagination
          colSpan={2}
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          total={ITEMS.length}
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
    <div className="w-full max-w-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 3 }, (_, index) => (
            <TableRow key={index}>
              <TableCell>
                <Skeleton className="h-4 w-8" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-16" />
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

/** An empty result set stays inside the table: one row, spanning every column, carries the message. */
export default function EmptyState() {
  return (
    <div className="w-full max-w-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell colSpan={3} className="py-8 text-center">
              <div className="flex flex-col items-center gap-3">
                <p className="text-muted-foreground">No items yet.</p>
                <Button variant="outline" size="sm">
                  Add item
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
(First page, Previous page…) and disabled at either end. Every word the footer draws is a prop for
another language: `rowsPerPageLabel`, `pageLabel`, `ofLabel`, `paginationLabel` and the four
`firstPageLabel`, `previousPageLabel`, `nextPageLabel` and `lastPageLabel`.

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
