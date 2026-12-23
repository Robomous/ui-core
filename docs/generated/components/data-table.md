# DataTable

> A Table that sorts, filters, hides columns, selects rows and pages, on TanStack Table v9. Every slice of its state is controlled or held for you, and it is imported from its own subpath, @robomous/ui-core/data-table.

```tsx
import {
  DataTable,
  DataTableToolbar,
  DataTableFilter,
  DataTableViewOptions,
  DataTableColumnHeader,
  DataTableContent,
  DataTablePagination,
  DataTableSelectionCount,
  createDataTableColumnHelper,
  useDataTable,
} from "@robomous/ui-core/data-table";
import type {
  DataTableColumnDef,
  DataTableColumn,
  DataTableColumnMeta,
  DataTableFeatures,
  DataTableInstance,
  DataTableRow,
  DataTableSortingState,
  DataTableColumnFiltersState,
  DataTableVisibilityState,
  DataTableRowSelectionState,
  DataTablePaginationState,
} from "@robomous/ui-core/data-table";
```

- **Category:** Data display
- **Built on:** TanStack Table, native HTML
- **Source:** `src/components/data-table.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

The reader works through more rows than fit on a screen and needs to sort, search, pick columns, select rows for a bulk action or page through them.

## When not to use

For a handful of rows the reader only reads, use Table. For entries with no shared columns, use Item.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `DataTable` | `data-table` | The root of a data table: it holds the rows, the columns and the state of a TanStack Table, and renders its parts in a column: a `DataTableToolbar` above, the `DataTableContent` table, and whatever else reads the same table. Sorting, filters, column visibility, row selection and pagination are each a controlled pair (`sorting` with `onSortingChange`) or held here from a `default…` value; every change reaches its `on…Change` either way, as a value. Keep `data` and `columns` stable (module scope, state or `useMemo`): a new array each render re-derives every row and sends the table back to its first page. |
| `DataTableToolbar` | `data-table-toolbar` | The row above the table: a `DataTableFilter` at the start, which grows to take the line, and at the end whatever acts on the table, a `DataTableViewOptions` or a bulk action. The filter shrinks before anything wraps and the Columns button drops its word below 16rem, so the two share one line on a phone; a second filter wraps under the first when there is no room for both. |
| `DataTableFilter` | `data-table-filter` | A search field that filters the rows as the reader types: across every text and number column by default (the table's global filter), or in one column when `column` names it. Its `label` is the field's accessible name; Escape and the clear button empty it. |
| `DataTableViewOptions` | `data-table-view-options` | The menu of the table's columns, each a checkbox that shows or hides it, behind a `Columns` button that sits at the toolbar's far end; in a toolbar narrower than 16rem it shows its icon alone and keeps its name. It lists every column that can hide (all but the select column and one with `enableHiding: false`), by its `meta.label`, its string `header` or its id. The menu stays open while the reader toggles, and Escape closes it. The last column left showing cannot be hidden: its item is disabled, so the table never loses every column. |
| `DataTableColumnHeader` | `data-table-column-header` | A column's header that sorts and hides it: a button with the title and the sort's direction that opens a menu of Ascending, Descending and, when the column can hide, Hide column (disabled on the last column showing). The `th` around it carries `aria-sort` while the column orders the rows. A column that cannot sort shows its title alone. A column whose `header` is a string gets one by itself; write it in a header function to give the title other words than the menu's. |
| `DataTableContent` | `data-table-content` | The table itself: a `Table` with a header row of the visible columns and a body of the rows on the page. `children` close its card below the horizontal scroller, so a `DataTablePagination` stays in view however far the table scrolls sideways. A sorted column's `th` carries `aria-sort`, a selected row `data-state="selected"`, and a page with no rows one row across every column that says so (`empty`). The checkbox column and the first data column stay pinned to the start edge while the rest scrolls under them, so the column that names a row never leaves. It is named like a `Table`: an `aria-label`, `aria-labelledby` or the title of a `TableFrame` around it. |
| `DataTablePagination` | `data-table-pagination` | The footer of the table, wired to it, below the horizontal scroller so it never scrolls out of view. On the left, how many rows are selected when the table is `selectable` (`2 of 45 selected`), or else the range of the rows that match (`11–20 of 45`), a polite live region that announces a filter or a page change; with one page it is a count (`8 runs`). On the right the pager, which follows the table's width, not the screen's: a narrow table shows the position (`2/5`) with previous and next; from 28rem the position reads `Page 2 of 5` and first and last join; from 42rem Rows per page joins too. Picking a page size returns to the first page. Every word it draws is a prop. |
| `DataTableSelectionCount` | `data-table-selection-count` | How many of the rows that match are selected: `2 of 45 selected`. For the toolbar or a `TableFrameHeader`; a bulk action beside it reads the same selection from `useDataTable`. |

Also exported: `createDataTableColumnHelper`, `useDataTable`, `DataTableColumnDef`, `DataTableColumn`, `DataTableColumnMeta`, `DataTableFeatures`, `DataTableInstance`, `DataTableRow`, `DataTableSortingState`, `DataTableColumnFiltersState`, `DataTableVisibilityState`, `DataTableRowSelectionState`, `DataTablePaginationState`.

## API

### DataTable

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` (required) | `DataTableColumnDef<TData, any>[]` | — | The columns, from `createDataTableColumnHelper<TData>()`. A column whose `header` is a string gets a `DataTableColumnHeader` of that title when it can sort. |
| `data` (required) | `TData[]` | — | The rows. Keep the array stable between renders that do not change it. |
| `getRowId` | `(row: TData, index: number) => string` | — | A stable id for each row, for selection to follow a row through sorting and paging. Without it a row's id is its index in `data`. |
| `selectable` | `boolean \| ((row: TData) => boolean)` | `false` | Adds a checkbox column ahead of the others, with a select-all for the rows on the page. A function decides row by row which rows can be selected. |
| `selectAllLabel` | `string` | `"Select all rows on this page"` | The name of the select-all checkbox in the header. |
| `selectRowLabel` | `(row: TData) => string` | — | The name of a row's checkbox. By default it is "Select" and the row's first text or number value (`Select Alex Morgan`), or "Select row" and its position in `data`. |
| `sorting` | `DataTableSortingState` | — | The sort, to control it. Pair it with `onSortingChange`. |
| `defaultSorting` | `DataTableSortingState` | `[]` | The sort a table that is not controlled starts with. |
| `onSortingChange` | `(sorting: DataTableSortingState) => void` | — | Runs with the new sort when the reader picks one. |
| `columnFilters` | `DataTableColumnFiltersState` | — | Each column's filter value, to control them. Pair it with `onColumnFiltersChange`. |
| `defaultColumnFilters` | `DataTableColumnFiltersState` | `[]` | The column filters a table that is not controlled starts with. |
| `onColumnFiltersChange` | `(columnFilters: DataTableColumnFiltersState) => void` | — | Runs with the new column filters when one changes. |
| `globalFilter` | `string` | — | The text every column is searched for, to control it. Pair it with `onGlobalFilterChange`. |
| `defaultGlobalFilter` | `string` | `""` | The search a table that is not controlled starts with. |
| `onGlobalFilterChange` | `(globalFilter: string) => void` | — | Runs with the new search text when it changes. |
| `columnVisibility` | `DataTableVisibilityState` | — | Which columns are shown, to control it. Pair it with `onColumnVisibilityChange`. |
| `defaultColumnVisibility` | `DataTableVisibilityState` | `{}` | The columns a table that is not controlled starts with hidden (`{ email: false }`). |
| `onColumnVisibilityChange` | `(columnVisibility: DataTableVisibilityState) => void` | — | Runs with the new visibility when a column is shown or hidden. |
| `rowSelection` | `DataTableRowSelectionState` | — | The selected rows by id, to control them. Pair it with `onRowSelectionChange`. |
| `defaultRowSelection` | `DataTableRowSelectionState` | `{}` | The rows a table that is not controlled starts with selected. |
| `onRowSelectionChange` | `(rowSelection: DataTableRowSelectionState) => void` | — | Runs with the new selection when a row, or the page, is selected or cleared. |
| `pagination` | `DataTablePaginationState` | — | The page and its size, to control them. Pair it with `onPaginationChange`. |
| `defaultPagination` | `DataTablePaginationState` | `{ pageIndex: 0, pageSize: 10 }` | The page and page size a table that is not controlled starts with. |
| `onPaginationChange` | `(pagination: DataTablePaginationState) => void` | — | Runs with the new page and page size. The table returns to its first page when the rows, the sort or a filter change. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DataTableToolbar

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DataTableFilter

Accepts everything `Omit< React.ComponentProps<typeof SearchInput>, "value" | "defaultValue" | "onValueChange" | "aria-label" >` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `column` | `string` | — | The id of the one column to filter. Without it the text is searched for in every column. |
| `label` | `string` | `"Filter rows"` | The field's accessible name, for a field that shows no label of its own. |
| `placeholder` | `string` | `"Filter…"` | The hint shown while the field is empty. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DataTableViewOptions

Accepts everything `React.ComponentProps<typeof Button>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"Columns"` | The trigger's text, and its accessible name. |
| `menuLabel` | `string` | `"Toggle columns"` | The heading at the top of the menu. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DataTableColumnHeader

Accepts everything `Omit<React.ComponentProps<"div">, "title">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `column` (required) | `DataTableColumn<TData, TValue>` | — | The column the header is for: the `column` of the header function's context. |
| `title` (required) | `string` | — | The column's name, shown in the header and naming its button. |
| `ascendingLabel` | `string` | `"Ascending"` | The menu item that sorts the column from the smallest value up. |
| `descendingLabel` | `string` | `"Descending"` | The menu item that sorts the column from the largest value down. |
| `hideLabel` | `string` | `"Hide column"` | The menu item that hides the column. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DataTableContent

Accepts everything `Omit<React.ComponentProps<typeof Table>, "footer" | "stickyStart">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `empty` | `React.ReactNode` | `"No results."` | What the body says when no row matches: a sentence, or an `Empty` with an action. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DataTablePagination

Accepts everything `Omit<React.ComponentProps<"div">, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `unit` | `string` | `"rows"` | The noun after the count when there is one page: `8 runs`. |
| `pageSizeOptions` | `number[]` | `[10, 20, 50, 100]` | The choices in the rows-per-page select; the table's page size should be one of them. |
| `loading` | `boolean` | `false` | The count is still loading: the range and the page number become skeletons and the pager is disabled, so the reader cannot page toward a total that is not known yet. |
| `selectionLabel` | `(selected: number, total: number) => string` | `(selected, total) => `${selected} of ${total} selected`` | The words for the selection, from the count of selected rows and of the rows that match, shown on the left of a `selectable` table in place of the range. |
| `rowsPerPageLabel` | `string` | `"Rows per page"` | The words beside the rows-per-page select, and its accessible name. |
| `pageLabel` | `string` | `"Page"` | The word before the page position (`Page 2 of 13`). |
| `ofLabel` | `string` | `"of"` | The word between a position and its total, in the range and in the page position. |
| `paginationLabel` | `string` | `"Pagination"` | The accessible name of the group of pager buttons. |
| `firstPageLabel` | `string` | `"First page"` | The name, and tooltip, of the button that goes to the first page. |
| `previousPageLabel` | `string` | `"Previous page"` | The name, and tooltip, of the button that goes to the previous page. |
| `nextPageLabel` | `string` | `"Next page"` | The name, and tooltip, of the button that goes to the next page. |
| `lastPageLabel` | `string` | `"Last page"` | The name, and tooltip, of the button that goes to the last page. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### DataTableSelectionCount

Accepts everything `Omit<React.ComponentProps<"p">, "children">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `(selected: number, total: number) => string` | `(selected, total) => `${selected} of ${total} selected`` | The words, from the count of selected rows and of the rows that match the filters. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

None.

## State

- `DataTable`: controlled with `columnFilters`, uncontrolled with `defaultColumnFilters`; `onColumnFiltersChange` reports changes.
- `DataTable`: controlled with `columnVisibility`, uncontrolled with `defaultColumnVisibility`; `onColumnVisibilityChange` reports changes.
- `DataTable`: controlled with `globalFilter`, uncontrolled with `defaultGlobalFilter`; `onGlobalFilterChange` reports changes.
- `DataTable`: controlled with `pagination`, uncontrolled with `defaultPagination`; `onPaginationChange` reports changes.
- `DataTable`: controlled with `rowSelection`, uncontrolled with `defaultRowSelection`; `onRowSelectionChange` reports changes.
- `DataTable`: controlled with `sorting`, uncontrolled with `defaultSorting`; `onSortingChange` reports changes.

## Composition

- **Behaviour from:** `@tanstack/react-table`
- **Composes:** `Button`, `ButtonGroup`, `Checkbox`, `DropdownMenu`, `SearchInput`, `Select`, `Skeleton`, `TableFrame`, `Tooltip`
- **`asChild`:** `DataTableViewOptions`

## Guide

Demo `examples/catalog/src/demos/data-table/overview.tsx`:

```tsx
import { Badge } from "@robomous/ui-core";
import {
  DataTable,
  DataTableContent,
  DataTableFilter,
  DataTablePagination,
  DataTableToolbar,
  DataTableViewOptions,
  createDataTableColumnHelper,
} from "@robomous/ui-core/data-table";

type Run = { id: string; model: string; status: Status; owner: string; score: number };
type Status = "succeeded" | "running" | "failed" | "queued";

const MODELS = ["detector-v3.2", "detector-v3.1", "segmenter-v1.4", "classifier-v2.0"];
const OWNERS = ["Alex Morgan", "Sam Rivera", "Jordan Lee", "Casey Kim", "Riley Chen"];
const STATUSES: Status[] = ["succeeded", "running", "succeeded", "failed", "queued"];
const RUNS: Run[] = Array.from({ length: 32 }, (_, i) => ({
  id: `run-${String(1042 - i)}`,
  model: MODELS[i % MODELS.length]!,
  status: STATUSES[(i * 3) % STATUSES.length]!,
  owner: OWNERS[(i * 2) % OWNERS.length]!,
  score: 0.95 - ((i * 37) % 23) / 100,
}));

const BADGE = {
  succeeded: { variant: "success", label: "Succeeded" },
  running: { variant: "info", label: "Running" },
  failed: { variant: "destructive", label: "Failed" },
  queued: { variant: "quiet", label: "Queued" },
} as const;

const column = createDataTableColumnHelper<Run>();
const columns = column.columns([
  column.accessor("id", {
    header: "Run",
    cell: (info) => <span className="font-mono">{info.getValue()}</span>,
    enableHiding: false,
  }),
  column.accessor("model", { header: "Model" }),
  column.accessor("status", {
    header: "Status",
    cell: (info) => {
      const badge = BADGE[info.getValue()];
      return <Badge variant={badge.variant}>{badge.label}</Badge>;
    },
  }),
  column.accessor("owner", { header: "Owner" }),
  column.accessor("score", {
    header: "mAP@50",
    cell: (info) => info.getValue().toFixed(3),
    meta: { align: "end" },
  }),
]);

/** Every part at once: a search across the columns, the column menu, sortable headers, a checkbox per row, and the footer's selection count and pager. */
export default function Overview() {
  return (
    <DataTable
      className="max-w-3xl"
      columns={columns}
      data={RUNS}
      getRowId={(run) => run.id}
      selectable
    >
      <DataTableToolbar>
        <DataTableFilter label="Filter runs" placeholder="Filter runs…" />
        <DataTableViewOptions />
      </DataTableToolbar>
      <DataTableContent aria-label="Training runs">
        <DataTablePagination unit="runs" />
      </DataTableContent>
    </DataTable>
  );
}
```

### Usage

DataTable is the one component with a dependency you install: TanStack Table v9 is an optional
peer dependency, and DataTable lives in its own subpath so an app that never imports it never needs
it.

```sh
pnpm add @tanstack/react-table@^9
```

```tsx
import {
  DataTable,
  DataTableContent,
  DataTableFilter,
  DataTablePagination,
  DataTableToolbar,
  createDataTableColumnHelper,
} from "@robomous/ui-core/data-table";

type Run = { id: string; model: string; score: number };

const column = createDataTableColumnHelper<Run>();
const columns = column.columns([
  column.accessor("id", { header: "Run" }),
  column.accessor("model", { header: "Model" }),
  column.accessor("score", { header: "mAP@50", meta: { align: "end" } }),
]);

export function Runs({ runs }: { runs: Run[] }) {
  return (
    <DataTable columns={columns} data={runs} getRowId={(run) => run.id}>
      <DataTableToolbar>
        <DataTableFilter label="Filter runs" />
      </DataTableToolbar>
      <DataTableContent aria-label="Runs">
        <DataTablePagination unit="runs" />
      </DataTableContent>
    </DataTable>
  );
}
```

> **Note: Keep the columns and the rows stable**
>
> Define `columns` at module scope and keep `data` in state or a `useMemo`. A new array on every
> render re-derives every row, and a new `data` array sends the table back to its first page.

Columns come from `createDataTableColumnHelper`, the subpath's own: TanStack Table v9 types a
column by the features of the table it belongs to, so the helper is TanStack's `createColumnHelper`
bound to the features DataTable registers. `accessor`, `display` and `group` work as TanStack
documents them. Beside `header` and `cell`, a column's `meta` takes `align: "end"` for figures and a
`label` for the column menu.

### Composition

```text
DataTable                  the rows, the columns and the state; lays its children out in a column
├─ DataTableToolbar        the row above the table
│  ├─ DataTableFilter      a search across every column, or one (`column`); grows to take the line
│  └─ DataTableViewOptions the Columns menu, at the toolbar's far end
└─ DataTableContent        the Table: header, rows, the empty row
   └─ DataTablePagination  the footer: the selection count or the range, and the pager

DataTableColumnHeader      a sortable header, written for you from a string `header`
DataTableSelectionCount    `2 of 45 selected`, for a toolbar with a bulk action
useDataTable()             the table instance, for a part of your own
```

`DataTableContent` is a `Table`, so it sits in a `TableFrame` like one, and the frame's title names
it. Its children close its card below the horizontal scroller, so the pager stays in view however
far the table is scrolled sideways.

> **Note: TanStack types, by exception**
>
> A component here keeps its library's types out of its public API. DataTable is the maintainer's
> exception, and only in two places: `columns` takes `DataTableColumnDef`, which is TanStack Table's
> `ColumnDef` bound to DataTable's features, and `useDataTable` returns TanStack's table instance.
> The state props and their callbacks use DataTable's own shapes (`DataTableSortingState` and its
> siblings) and receive values, never TanStack's updaters.

### Examples

#### Sorting

A column whose `header` is a string gets a `DataTableColumnHeader`: a quiet button with the title
and the sort's direction, whose menu sorts ascending or descending and hides the column. The sorted
column's `th` carries `aria-sort`; one column orders the rows at a time. Write the header yourself
with a header function to change the menu's words, and set `enableSorting: false` on a column the
reader should not sort. `defaultSorting` sets the order the table opens with.

Demo `examples/catalog/src/demos/data-table/sorting.tsx`:

```tsx
import {
  DataTable,
  DataTableColumnHeader,
  DataTableContent,
  createDataTableColumnHelper,
} from "@robomous/ui-core/data-table";

type Model = { name: string; task: string; params: number; score: number };

const MODELS: Model[] = [
  { name: "detector-v3.2", task: "Detection", params: 41.2, score: 0.912 },
  { name: "segmenter-v1.4", task: "Segmentation", params: 63.8, score: 0.874 },
  { name: "classifier-v2.0", task: "Classification", params: 11.7, score: 0.951 },
  { name: "detector-v3.1", task: "Detection", params: 40.9, score: 0.897 },
  { name: "tracker-v0.9", task: "Tracking", params: 22.4, score: 0.803 },
];

const column = createDataTableColumnHelper<Model>();
const columns = column.columns([
  // A string header becomes a sortable DataTableColumnHeader on its own.
  column.accessor("name", {
    header: "Model",
    cell: (info) => <span className="font-mono">{info.getValue()}</span>,
  }),
  column.accessor("task", { header: "Task", enableSorting: false }),
  column.accessor("params", {
    header: "Params (M)",
    cell: (info) => info.getValue().toFixed(1),
    meta: { align: "end" },
  }),
  // A header function writes the header itself, for other words in its menu.
  column.accessor("score", {
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title="mAP@50"
        ascendingLabel="Lowest first"
        descendingLabel="Highest first"
      />
    ),
    cell: (info) => info.getValue().toFixed(3),
    meta: { align: "end", label: "mAP@50" },
  }),
]);

/** Each sortable header is a button whose menu sorts ascending or descending; the sorted `th` carries `aria-sort`. */
export default function Sorting() {
  return (
    <DataTable
      className="max-w-2xl"
      columns={columns}
      data={MODELS}
      defaultSorting={[{ id: "score", desc: true }]}
    >
      <DataTableContent aria-label="Models" />
    </DataTable>
  );
}
```

#### Filtering

`DataTableFilter` is a `SearchInput` that filters as the reader types. Without `column` it searches
every column that holds text or numbers, which is what a reader searching a table usually wants:
they rarely know which column holds the term. With `column` it filters that one. Its `label` is the
field's accessible name. The footer's count is a polite live region, so the number of matches
announces itself.

Demo `examples/catalog/src/demos/data-table/filtering.tsx`:

```tsx
import {
  DataTable,
  DataTableContent,
  DataTableFilter,
  DataTablePagination,
  DataTableToolbar,
  createDataTableColumnHelper,
} from "@robomous/ui-core/data-table";

type Member = { name: string; email: string; team: string; role: string };

const MEMBERS: Member[] = [
  { name: "Alex Morgan", email: "alex.morgan@example.com", team: "Perception", role: "Admin" },
  { name: "Sam Rivera", email: "sam.rivera@example.com", team: "Platform", role: "Editor" },
  { name: "Jordan Lee", email: "jordan.lee@example.com", team: "Perception", role: "Viewer" },
  { name: "Casey Kim", email: "casey.kim@example.com", team: "Labeling", role: "Editor" },
  { name: "Riley Chen", email: "riley.chen@example.com", team: "Platform", role: "Viewer" },
  { name: "Avery Patel", email: "avery.patel@example.com", team: "Labeling", role: "Admin" },
];

const column = createDataTableColumnHelper<Member>();
const columns = column.columns([
  column.accessor("name", { header: "Name" }),
  column.accessor("email", { header: "Email" }),
  column.accessor("team", { header: "Team" }),
  column.accessor("role", { header: "Role" }),
]);

/** `DataTableFilter` searches every column by default; `column` narrows it to one. The count in the footer announces itself. */
export default function Filtering() {
  return (
    <DataTable className="max-w-2xl" columns={columns} data={MEMBERS}>
      <DataTableToolbar>
        <DataTableFilter label="Search members" placeholder="Search members…" />
        <DataTableFilter column="team" label="Filter by team" placeholder="Team…" />
      </DataTableToolbar>
      <DataTableContent aria-label="Members">
        <DataTablePagination unit="members" />
      </DataTableContent>
    </DataTable>
  );
}
```

#### Selection

`selectable` adds a checkbox column: a select-all in the header for the rows on the page, mixed
while some of them are chosen, and one checkbox per row, named after the row's first value. A
selected row takes `data-state="selected"` and the selected surface. Pass a function to keep some
rows out of the selection; their checkboxes are disabled. `DataTableSelectionCount` says how many
are chosen; a `DataTablePagination` says it on its left by itself, in place of the range. A bulk
action of your own reads the selection from `useDataTable`. Give `getRowId` a stable id so the
selection follows a row through sorting and paging.

Demo `examples/catalog/src/demos/data-table/selection.tsx`:

```tsx
import { Button } from "@robomous/ui-core";
import {
  DataTable,
  DataTableContent,
  DataTableSelectionCount,
  DataTableToolbar,
  createDataTableColumnHelper,
  useDataTable,
} from "@robomous/ui-core/data-table";

type Dataset = { name: string; images: number; locked: boolean };

const DATASETS: Dataset[] = [
  { name: "warehouse-floor", images: 12480, locked: false },
  { name: "loading-dock", images: 8312, locked: false },
  { name: "golden-set", images: 2000, locked: true },
  { name: "night-shift", images: 5175, locked: false },
  { name: "forklift-close", images: 940, locked: false },
];

const column = createDataTableColumnHelper<Dataset>();
const columns = column.columns([
  column.accessor("name", {
    header: "Dataset",
    cell: (info) => (
      <span className="font-mono">
        {info.getValue()}
        {info.row.original.locked ? <span className="text-muted-foreground"> (locked)</span> : null}
      </span>
    ),
  }),
  column.accessor("images", {
    header: "Images",
    cell: (info) => info.getValue().toLocaleString("en-US"),
    meta: { align: "end" },
  }),
]);

// A bulk action of your own reads the same selection through `useDataTable`.
function ArchiveSelected() {
  const table = useDataTable<Dataset>();
  const count = table.getSelectedRowModel().rows.length;
  return (
    <Button
      variant="outline"
      className="ml-auto"
      disabled={count === 0}
      onClick={() => table.resetRowSelection(true)}
    >
      Archive
    </Button>
  );
}

/** `selectable` adds a checkbox per row and a select-all for the page; a function keeps some rows out of it. */
export default function Selection() {
  return (
    <DataTable
      className="max-w-md"
      columns={columns}
      data={DATASETS}
      getRowId={(dataset) => dataset.name}
      selectable={(dataset) => !dataset.locked}
      defaultRowSelection={{ "loading-dock": true }}
    >
      <DataTableToolbar>
        <DataTableSelectionCount />
        <ArchiveSelected />
      </DataTableToolbar>
      <DataTableContent aria-label="Datasets" />
    </DataTable>
  );
}
```

#### Column visibility

`DataTableViewOptions` is a `Columns` button whose menu lists every column that can hide, each a
checkbox item. The menu stays open while the reader toggles, so several columns go in one visit.
`enableHiding: false` keeps a column out of it, and `defaultColumnVisibility` starts a column
hidden. The last column left showing cannot be hidden, here or from its header: its item is
disabled until another column is shown again.

Demo `examples/catalog/src/demos/data-table/visibility.tsx`:

```tsx
import {
  DataTable,
  DataTableContent,
  DataTableToolbar,
  DataTableViewOptions,
  createDataTableColumnHelper,
} from "@robomous/ui-core/data-table";

type Camera = { id: string; site: string; resolution: string; fps: number; firmware: string };

const CAMERAS: Camera[] = [
  { id: "cam-01", site: "Monterrey", resolution: "1920×1080", fps: 30, firmware: "4.2.1" },
  { id: "cam-02", site: "Monterrey", resolution: "2560×1440", fps: 25, firmware: "4.2.1" },
  { id: "cam-03", site: "Guadalajara", resolution: "1920×1080", fps: 60, firmware: "4.1.7" },
  { id: "cam-04", site: "Mexico City", resolution: "3840×2160", fps: 15, firmware: "4.2.0" },
];

const column = createDataTableColumnHelper<Camera>();
const columns = column.columns([
  column.accessor("id", {
    header: "Camera",
    cell: (info) => <span className="font-mono">{info.getValue()}</span>,
    // Always shown: it names the row.
    enableHiding: false,
  }),
  column.accessor("site", { header: "Site" }),
  column.accessor("resolution", { header: "Resolution", enableSorting: false }),
  column.accessor("fps", { header: "FPS", meta: { align: "end" } }),
  column.accessor("firmware", { header: "Firmware", enableSorting: false }),
]);

/** `DataTableViewOptions` lists every column that can hide; `defaultColumnVisibility` starts one hidden. */
export default function Visibility() {
  return (
    <DataTable
      className="max-w-2xl"
      columns={columns}
      data={CAMERAS}
      defaultColumnVisibility={{ firmware: false }}
    >
      <DataTableToolbar>
        <DataTableViewOptions />
      </DataTableToolbar>
      <DataTableContent aria-label="Cameras" />
    </DataTable>
  );
}
```

#### Pagination

`DataTablePagination` is the table's footer, wired to it: the range of the matching rows, Rows per
page, the page position and first / previous / next / last. Every word it draws is a prop, and
`pageSizeOptions` sets the choices. Picking a page size returns to the first page, and so does a
change to the rows, the sort or a filter. With one page it is a count, in `unit`. In a `selectable`
table its left side says how many rows are selected (`selectionLabel`) and the range is heard, not
shown.

Demo `examples/catalog/src/demos/data-table/pagination.tsx`:

```tsx
import {
  DataTable,
  DataTableContent,
  DataTablePagination,
  createDataTableColumnHelper,
} from "@robomous/ui-core/data-table";

type Frame = { index: number; camera: string; labels: number };

const FRAMES: Frame[] = Array.from({ length: 45 }, (_, i) => ({
  index: i + 1,
  camera: `cam-0${(i % 4) + 1}`,
  labels: (i * 7) % 13,
}));

const column = createDataTableColumnHelper<Frame>();
const columns = column.columns([
  column.accessor("index", { header: "Frame" }),
  column.accessor("camera", {
    header: "Camera",
    cell: (info) => <span className="font-mono">{info.getValue()}</span>,
  }),
  column.accessor("labels", { header: "Labels", meta: { align: "end" } }),
]);

/** `DataTablePagination` is `TablePagination` wired to the table: the range, rows per page and the pager. */
export default function Pagination() {
  return (
    <DataTable
      className="max-w-xl"
      columns={columns}
      data={FRAMES}
      defaultPagination={{ pageIndex: 0, pageSize: 5 }}
    >
      <DataTableContent aria-label="Frames">
        <DataTablePagination unit="frames" pageSizeOptions={[5, 10, 20]} />
      </DataTableContent>
    </DataTable>
  );
}
```

#### Small screens

DataTable follows the width it is given, not the screen's. The filter takes the toolbar's line and
the Columns button stays beside it, showing its icon alone in a toolbar under 16rem. The table
scrolls sideways inside its card, while the checkbox column and the first data column stay pinned
to the start edge, opaque in every row state, with a hairline where the rest slides under them; in
a right-to-left page they hold the right edge. The footer sits outside the scroller and compacts
by the table's width, through container queries: under 28rem it shows the position (`2/5`) with
previous and next; from 28rem the position reads `Page 2 of 5` and first and last join; from 42rem
Rows per page joins too. Put the column that names a row first, since it is the one that stays.
The overview at the top shows all of it on a phone.

#### Empty

A page with no rows keeps the header and says so in one row across every column: "No results." by
default, or what `empty` holds, a sentence or a next step.

Demo `examples/catalog/src/demos/data-table/empty.tsx`:

```tsx
import { Button } from "@robomous/ui-core";
import {
  DataTable,
  DataTableContent,
  DataTableFilter,
  DataTableToolbar,
  createDataTableColumnHelper,
} from "@robomous/ui-core/data-table";

type Label = { name: string; color: string; uses: number };

const LABELS: Label[] = [];

const column = createDataTableColumnHelper<Label>();
const columns = column.columns([
  column.accessor("name", { header: "Label" }),
  column.accessor("color", { header: "Colour" }),
  column.accessor("uses", { header: "Uses", meta: { align: "end" } }),
]);

/** With no rows, one row across every column says so; `empty` takes a sentence or a next step. */
export default function Empty() {
  return (
    <DataTable className="max-w-xl" columns={columns} data={LABELS}>
      <DataTableToolbar>
        <DataTableFilter label="Filter labels" placeholder="Filter labels…" />
      </DataTableToolbar>
      <DataTableContent
        aria-label="Labels"
        empty={
          <div className="flex flex-col items-center gap-3">
            <p>No labels yet.</p>
            <Button variant="outline" size="sm">
              Add label
            </Button>
          </div>
        }
      />
    </DataTable>
  );
}
```

#### Controlled

Every slice of the table's state is a pair: `sorting` and `onSortingChange`, `columnFilters`,
`globalFilter`, `columnVisibility`, `rowSelection` and `pagination` the same. Pass the value to own
it, for the URL or a server request; leave it out and the table holds it, from `defaultSorting` and
its siblings. Each `on…Change` receives the new value either way, never an updater.

Demo `examples/catalog/src/demos/data-table/controlled.tsx`:

```tsx
import {
  DataTable,
  DataTableContent,
  DataTablePagination,
  createDataTableColumnHelper,
  type DataTablePaginationState,
  type DataTableRowSelectionState,
  type DataTableSortingState,
} from "@robomous/ui-core/data-table";
import { useState } from "react";

type Job = { id: string; queue: string; minutes: number };

const JOBS: Job[] = Array.from({ length: 12 }, (_, i) => ({
  id: `job-${String(301 + i)}`,
  queue: ["export", "train", "label"][i % 3]!,
  minutes: ((i * 17) % 40) + 3,
}));

const column = createDataTableColumnHelper<Job>();
const columns = column.columns([
  column.accessor("id", {
    header: "Job",
    cell: (info) => <span className="font-mono">{info.getValue()}</span>,
  }),
  column.accessor("queue", { header: "Queue" }),
  column.accessor("minutes", { header: "Minutes", meta: { align: "end" } }),
]);

/** Each slice can live in your state: pass the value and its `on…Change`, and the table follows it. */
export default function Controlled() {
  const [sorting, setSorting] = useState<DataTableSortingState>([{ id: "minutes", desc: true }]);
  const [pagination, setPagination] = useState<DataTablePaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });
  const [rowSelection, setRowSelection] = useState<DataTableRowSelectionState>({});
  const sorted = sorting[0];

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <DataTable
        columns={columns}
        data={JOBS}
        getRowId={(job) => job.id}
        selectable
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
      >
        <DataTableContent aria-label="Jobs">
          <DataTablePagination unit="jobs" pageSizeOptions={[5, 10]} />
        </DataTableContent>
      </DataTable>
      <p className="text-[13px] text-muted-foreground tabular-nums">
        {sorted
          ? `Sorted by ${sorted.id}, ${sorted.desc ? "descending" : "ascending"}`
          : "Unsorted"}
        {" · "}page {pagination.pageIndex + 1}
        {" · "}
        {Object.keys(rowSelection).join(", ") || "nothing selected"}
      </p>
    </div>
  );
}
```

### Guidelines

**Do**

- Name the table with an `aria-label`, or a `TableFrame` title around `DataTableContent`.
- Give `getRowId` a stable id whenever rows can be selected.
- Right-align a column of figures with `meta: { align: "end" }`; its cells turn tabular.
- Give each `DataTableFilter` a `label` that says what it searches.

**Don't**

- Don't use a DataTable for a few rows the reader only reads; use Table.
- Don't build `columns` or `data` inline in the render; keep them stable.
- Don't hide the column that names a row; set `enableHiding: false` on it.
- Don't put more than one action per row; move the rest into a menu.

### Accessibility

A real `<table>`, so headers, cells and their relations come from the platform; it is a table, not
a grid, so Tab moves through its controls and the arrow keys stay with them (APG,
[Table](https://www.w3.org/WAI/ARIA/apg/patterns/table/)). A sortable header is a button inside its
`th`, named by the column's title, that opens a menu; the sorted column's `th` carries `aria-sort`
(`ascending` or `descending`), and only that one. The current direction is the checked radio item
in the menu. The select-all checkbox is named "Select all rows on this page" and reads mixed while
some rows are chosen; each row's checkbox is named after the row ("Select run-1042"), and
`selectAllLabel` and `selectRowLabel` change both. The filter field is named by its `label`, the
Columns button by its text, and the footer's range is a polite live region, so a filter or a page
change announces the count. A selected row is marked by its checked checkbox, not by its surface
alone.

| Key | Action |
| --- | --- |
| Tab | Moves through the filter, the Columns button, the header buttons, the row checkboxes and the pager. |
| Enter / Space | Opens a header's or the Columns menu, toggles a focused checkbox, or presses a pager button. |
| ArrowDown / ArrowUp | Moves through an open menu's items. |
| Escape | Closes an open menu and returns focus to its button, or clears the filter. |

## Related

- [Table](table.md): A native table in a rounded card that is also its horizontal scroller, with hairlines between rows only. The header reads quieter than the data, and a TableFrame can seat it on a muted tray under a title.
- [Checkbox](checkbox.md): A box the reader ticks, with an indeterminate state for select-all. Its state is `aria-checked`, and inside a form it still posts its value.
- [DropdownMenu](dropdown-menu.md): A menu of actions opened from a trigger, sized to its items rather than the trigger. Neither the menu nor a submenu plays an exit animation, so the trigger can open the next one on the very next frame.
- [SearchInput](search-input.md): A search field with the magnifier ahead, a clear button once there is text, Escape to clear, an optional ⌘K shortcut and a loading state.
