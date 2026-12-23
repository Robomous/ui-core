"use client";

import * as React from "react";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_arrIncludes,
  filterFn_equals,
  filterFn_inDateRange,
  filterFn_inNumberRange,
  filterFn_includesString,
  filterFn_weakEquals,
  FlexRender,
  functionalUpdate,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type CellContext,
  type Column,
  type ColumnDef,
  type ColumnHelper,
  type HeaderContext,
  type ReactTable,
  type Row,
  type RowData,
  type Updater,
} from "@tanstack/react-table";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ChevronsUpDownIcon,
  EyeOffIcon,
  Settings2Icon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/button";
import { ButtonGroup } from "@/components/button-group";
import { Checkbox } from "@/components/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu";
import { SearchInput } from "@/components/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select";
import { Skeleton } from "@/components/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/tooltip";
import { useKeyboardScrollStop } from "@/hooks/use-keyboard-scroll-stop";

// The table DataTable draws. Its parts are DataTable's own anatomy, not exported: a caller
// shapes them through DataTable's props and its column definitions.

const TableFrameContext = React.createContext<{
  titleId: string;
  titled: boolean;
  setTitled: (titled: boolean) => void;
} | null>(null);

/** How a `TableCaption` tells its `Table` its id, so the table's scroll region can be named by it. */
const TableCaptionContext = React.createContext<((id: string | null) => void) | null>(null);

/**
 * The tray a `DataTableContent` can sit in: a muted, rounded surface with an optional
 * `DataTableFrameHeader` above the table, for its name on the left and a status line on the right.
 * The table's card keeps a surface's corner and the tray's is that plus the tray's 8px padding
 * (16px at the default radii), so the two curves share a centre: the one corner derived from what
 * it holds. A `DataTableFrameTitle` names the table inside it for assistive technology, unless the
 * table carries its own label.
 */
function DataTableFrame({ className, ...props }: React.ComponentProps<"div">) {
  const titleId = React.useId();
  const [titled, setTitled] = React.useState(false);
  const context = React.useMemo(() => ({ titleId, titled, setTitled }), [titleId, titled]);
  return (
    <TableFrameContext.Provider value={context}>
      <div
        data-slot="data-table-frame"
        className={cn(
          "flex w-full flex-col rounded-[calc(var(--radius-surface)+8px)] bg-muted/70 p-2 ring-1 ring-foreground/5 has-[>[data-slot=data-table-frame-header]]:pt-0 dark:bg-muted/40",
          className,
        )}
        {...props}
      />
    </TableFrameContext.Provider>
  );
}

/** The row above the table in a `DataTableFrame`: its title on the left, a status line on the right. */
function DataTableFrameHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="data-table-frame-header"
      className={cn(
        "flex h-10 items-center justify-between gap-4 px-2 text-[13px]/5 text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The table's name in a `DataTableFrameHeader`. It names the table and its scroll region for
 * assistive technology, unless `DataTableContent` carries an `aria-label` of its own.
 */
function DataTableFrameTitle({ className, id, ...props }: React.ComponentProps<"div">) {
  const frame = React.useContext(TableFrameContext);
  const setTitled = frame?.setTitled;
  React.useEffect(() => {
    if (!setTitled) return;
    setTitled(true);
    return () => setTitled(false);
  }, [setTitled]);
  return (
    <div
      data-slot="data-table-frame-title"
      id={id ?? frame?.titleId}
      className={cn("truncate", className)}
      {...props}
    />
  );
}

/**
 * A bordered, rounded card around a native table, with a scroller inside it, so a wide table
 * scrolls inside its own corners instead of taking the page with it. Rows are divided by hairlines
 * only, the header sits on a faintly muted band and reads quieter than the data (muted ink at
 * normal weight, an optional leading icon per column), and a badge in a cell reads at the cell's
 * own size. While the table is wider than its card and no cell holds a control Tab reaches, the
 * scroller takes a tab stop of its own, so the arrow keys can scroll it. It is a `region` named
 * like the table: by `aria-label`, `aria-labelledby`, the title of a `DataTableFrame` or its
 * caption. `footer` closes the card below the scroller, outside it. The scroller fades only its
 * end, since its start holds the pinned columns, and marks itself `data-scrolled` while it is
 * scrolled from its start, so a pinned column draws the edge the rest slides under.
 */
function Table({
  className,
  footer,
  ...props
}: React.ComponentProps<"table"> & { footer?: React.ReactNode }) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const needsStop = useKeyboardScrollStop(containerRef);
  React.useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    // Written on the element, not held in state: a scroll re-renders nothing. `scrollLeft` is
    // negative in a right-to-left page, so its magnitude is read.
    const mark = () => element.toggleAttribute("data-scrolled", Math.abs(element.scrollLeft) > 0);
    mark();
    element.addEventListener("scroll", mark, { passive: true });
    // The pinned width follows the columns' widths, which the scroller and the table resize with.
    const resize =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => fitPins(element));
    resize?.observe(element);
    if (element.firstElementChild) resize?.observe(element.firstElementChild);
    // A control that takes focus under the pinned columns is scrolled clear of them. The
    // scroll padding does that for the browser's own focus scrolling, but not in every engine
    // or direction (Chromium leaves a right-to-left one where it is): it is done here too.
    const reveal = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("[data-pin]")) return;
      // After the frame, so the browser's own focus scroll, which runs after this event, is done.
      requestAnimationFrame(() => {
        if (document.activeElement !== target) return;
        const padding = parseFloat(element.style.scrollPaddingInlineStart) || 0;
        if (padding === 0) return;
        const pinned = padding - FOCUS_ROOM;
        const port = element.getBoundingClientRect();
        const box = target.getBoundingClientRect();
        const rtl = getComputedStyle(element).direction === "rtl";
        // A pixel of slack for sub-pixel column edges.
        const under = rtl ? box.right > port.right - pinned + 1 : box.left < port.left + pinned - 1;
        if (under) target.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
    };
    element.addEventListener("focusin", reveal);
    return () => {
      element.removeEventListener("focusin", reveal);
      resize?.disconnect();
      element.removeEventListener("scroll", mark);
      element.removeAttribute("data-scrolled");
    };
  }, []);
  // And after every render, since a column shown or hidden changes what is pinned.
  React.useLayoutEffect(() => {
    if (containerRef.current) fitPins(containerRef.current);
  });
  const frame = React.useContext(TableFrameContext);
  const labelledBy =
    props["aria-labelledby"] ?? (frame?.titled && !props["aria-label"] ? frame.titleId : undefined);
  const [captionId, setCaptionId] = React.useState<string | null>(null);
  // The table itself is named by its caption natively; the region around it points at the same one.
  const regionLabelledBy =
    labelledBy ?? (props["aria-label"] ? undefined : (captionId ?? undefined));
  const named = Boolean(regionLabelledBy || props["aria-label"]);
  return (
    // The card draws the border and the focus ring; the container inside it
    // scrolls and fades the edge that has more to show. Split in two because
    // a mask erases everything at its element's edges, border and ring included.
    <div
      data-slot="table-card"
      className="relative w-full overflow-hidden rounded-surface border bg-card has-[>[data-slot=table-container]:focus-visible]:focus-ring"
    >
      <div
        ref={containerRef}
        data-slot="table-container"
        // A wide table is a scroll region a keyboard must be able to reach, and it takes the
        // table's own name. One that fits, or whose cells Tab already reaches, adds no tab stop.
        role={named ? "region" : undefined}
        aria-label={props["aria-label"]}
        aria-labelledby={regionLabelledBy}
        tabIndex={needsStop ? 0 : undefined}
        // Stated inline so the overflow the hook reads does not depend on the stylesheet.
        style={{ overflowX: "auto" }}
        className="group/scroller w-full outline-none supports-[animation-timeline:scroll()]:scroll-fade-e"
      >
        <TableCaptionContext.Provider value={setCaptionId}>
          <table
            data-slot="table"
            className={cn("w-full caption-bottom text-[13px]/5", className)}
            {...props}
            aria-labelledby={labelledBy}
          />
        </TableCaptionContext.Provider>
      </div>
      {footer}
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      // The header row keeps its band while a header's menu is open: the open-menu tint is a body
      // row's, and the pinned header cells could not follow it.
      className={cn(
        "bg-muted/40 [&_tr]:border-b [&_tr]:hover:bg-transparent [&_tr]:has-aria-expanded:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

/**
 * The closing band for a summary, a mirror of the header: the same faint surface, and the row's
 * label (DataTableContent's row header) in muted ink, so the figures after it carry the weight.
 */
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t bg-muted/40 font-medium tabular-nums [&_td,&_th]:h-11 [&_td,&_th]:py-0 [&_tr]:hover:bg-transparent [&>tr]:last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        // No transition: a row is hovered dozens of times a pass down the table,
        // so its tint follows the pointer at once.
        "border-b hover:bg-muted/40 has-aria-expanded:bg-muted/40 data-[state=selected]:bg-muted/70",
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        // A leading icon sits inline before the label, nudged down to the
        // label's x-height so the two read as one line.
        "h-10 px-3 text-start align-middle font-normal whitespace-nowrap text-muted-foreground first:ps-4 last:pe-4 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:stroke-[1.75] [&_svg:not([class*='size-'])]:size-3.5 [&>svg]:me-2 [&>svg]:inline-block [&>svg]:align-[-0.15em] [&:has([role=checkbox])]:pe-0",
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-3 py-3 align-middle whitespace-nowrap first:ps-4 last:pe-4 [&:has([role=checkbox])]:pe-0 [&_[data-slot=badge]]:h-6 [&_[data-slot=badge]]:px-2.5 [&_[data-slot=badge]]:text-[13px] [&_[data-slot=badge]]:font-normal",
        className,
      )}
      {...props}
    />
  );
}

function TableCaption({ className, id, ...props }: React.ComponentProps<"caption">) {
  const generatedId = React.useId();
  const captionId = id ?? generatedId;
  const setCaptionId = React.useContext(TableCaptionContext);
  React.useEffect(() => {
    if (!setCaptionId) return;
    setCaptionId(captionId);
    return () => setCaptionId(null);
  }, [setCaptionId, captionId]);
  return (
    <caption
      data-slot="table-caption"
      id={captionId}
      className={cn("border-t px-4 py-3 text-start text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

/** What a column definition may carry in `meta`, beside its header and cell. */
type DataTableColumnMeta = {
  /**
   * The column's name where the table writes it as text: the view options menu. Defaults to the
   * column's `header` when that is a string, then to its id.
   */
  label?: string;
  /**
   * `end` aligns the header and the cells to the end of the line (the right, the left in a
   * right-to-left page), for figures; their digits become tabular.
   */
  align?: "start" | "end";
  /**
   * `false` keeps the first data column from being pinned to the start edge while the table
   * scrolls sideways. Without it the first column is pinned whenever it takes at most 40% of the
   * table's width. Meaningless on any other column.
   */
  pinned?: boolean;
};

/**
 * The features every DataTable registers, and the one registry its columns are typed against:
 * sorting, column and global filtering, column visibility, row selection and pagination, with the
 * client-side row models and the sort and filter functions `"auto"` resolves to. TanStack Table v9
 * types a column definition by the features of the table it belongs to, which is why a column is
 * written with `createDataTableColumnHelper` and not TanStack's own helper.
 */
const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  columnVisibilityFeature,
  rowSelectionFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
    inNumberRange: filterFn_inNumberRange,
    equals: filterFn_equals,
    weakEquals: filterFn_weakEquals,
    arrIncludes: filterFn_arrIncludes,
    inDateRange: filterFn_inDateRange,
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
    basic: sortFn_basic,
  },
  columnMeta: metaHelper<DataTableColumnMeta>(),
});

/** The TanStack Table feature registry a DataTable is built with. */
type DataTableFeatures = typeof dataTableFeatures;
/** A column definition for a DataTable of `TData` rows. */
type DataTableColumnDef<TData extends RowData, TValue = unknown> = ColumnDef<
  DataTableFeatures,
  TData,
  TValue
>;
/** A column of a DataTable, as a header or a part receives it. */
type DataTableColumn<TData extends RowData, TValue = unknown> = Column<
  DataTableFeatures,
  TData,
  TValue
>;
/** A row of a DataTable. */
type DataTableRow<TData extends RowData> = Row<DataTableFeatures, TData>;
/** The table instance a DataTable holds, as `useDataTable` returns it. */
type DataTableInstance<TData extends RowData> = ReactTable<DataTableFeatures, TData>;

/** Which columns order the rows, and which way. One entry while sorting is by one column. */
type DataTableSortingState = { id: string; desc: boolean }[];
/** The filter value of each filtered column, by column id. */
type DataTableColumnFiltersState = { id: string; value: unknown }[];
/** Which columns are shown: a column whose id maps to `false` is hidden; one not listed is shown. */
type DataTableVisibilityState = Record<string, boolean>;
/** The selected rows, by row id (`getRowId`), each mapped to `true`; a row not listed is not selected. */
type DataTableRowSelectionState = Record<string, true>;
/** The page shown, from 0, and how many rows a page holds. */
type DataTablePaginationState = { pageIndex: number; pageSize: number };

/**
 * The column helper for a DataTable of `TData` rows: TanStack Table's `createColumnHelper`, bound
 * to the features DataTable registers, so `accessor`, `display` and `group` type their options
 * (`sortFn`, `filterFn`, `enableHiding`, `meta`) against the table they will be rendered in.
 */
function createDataTableColumnHelper<TData extends RowData>(): ColumnHelper<
  DataTableFeatures,
  TData
> {
  return createColumnHelper<DataTableFeatures, TData>();
}

/** The order of a table the reader cannot sort: the rows as `data` has them. */
const NO_SORT: DataTableSortingState = [];

/** The page of a table that does not paginate: the first, holding every row. */
const ALL_ROWS: DataTablePaginationState = { pageIndex: 0, pageSize: Number.MAX_SAFE_INTEGER };

/** The id of the checkbox column `selectable` adds ahead of the caller's columns. */
const SELECT_COLUMN_ID = "data-table-select";

const DataTableContext = React.createContext<{
  table: DataTableInstance<RowData>;
  /** Whether the table has its checkbox column, so the footer counts the selection. */
  selectable: boolean;
  selectAllLabel: string;
  selectRowLabel?: (row: unknown) => string;
  /** A `DataTablePagination` says it is mounted; the returned function says it left. */
  registerPager: () => () => void;
} | null>(null);

/** Whether this is a development build: a bundler writes `production` here for a release one. */
function isDevelopment() {
  try {
    return process.env.NODE_ENV !== "production";
  } catch {
    // No bundler and no Node: nothing to say it is development.
    return false;
  }
}

function useDataTableContext(part: string) {
  const context = React.useContext(DataTableContext);
  if (!context) throw new Error(`${part} must be rendered inside a DataTable.`);
  return context;
}

/**
 * The table instance of the nearest DataTable, for a part of your own: a bulk action that reads
 * the selected rows (`table.getSelectedRowModel()`), a filter of another kind
 * (`table.getColumn(id)?.setFilterValue(…)`). Throws outside a DataTable.
 */
function useDataTable<TData extends RowData = RowData>(): DataTableInstance<TData> {
  return useDataTableContext("useDataTable").table as unknown as DataTableInstance<TData>;
}

/**
 * One slice of the table's state, held here or by the caller: the caller's value wins when it is
 * given (controlled), and every change reaches `onChange` either way. TanStack hands an updater,
 * which is resolved against the latest value, so two updates in one event compose; a change the
 * controlled caller refuses is not carried into the next one, which builds on what is shown.
 */
function useSlice<T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange: ((value: T) => void) | undefined,
) {
  const [own, setOwn] = React.useState(defaultValue);
  const value = controlled === undefined ? own : controlled;
  // What an update composes from: the shown value, and within one event the value a previous
  // update in it just produced, so two changes in a row build on each other.
  const latest = React.useRef(value);
  const shown = React.useRef(value);
  React.useLayoutEffect(() => {
    latest.current = value;
    shown.current = value;
  });
  const set = (updater: Updater<T>) => {
    const next = functionalUpdate(updater, latest.current);
    latest.current = next;
    if (controlled === undefined) {
      setOwn(next);
    } else {
      // A controlled parent may refuse the change and not render. Once the event is over, compose
      // from what is shown again: an accepted change has rendered by then (React flushes a
      // discrete event's updates first), so `shown` holds it; a refused one never reached it.
      queueMicrotask(() => {
        latest.current = shown.current;
      });
    }
    onChange?.(next);
  };
  return [value, set] as const;
}

/** The value of the first data cell of a row that reads as text, for the row checkbox's name. */
function rowText<TData extends RowData>(row: DataTableRow<TData>): string | undefined {
  for (const cell of row.getVisibleCells()) {
    if (cell.column.id === SELECT_COLUMN_ID) continue;
    const value = cell.getValue();
    if (typeof value === "string" || typeof value === "number") return String(value);
  }
  return undefined;
}

/**
 * The checkbox column's content, 24px wide: with the cell's 16px start padding the column is
 * exactly 40px in every engine, which is where the first data column is pinned beside it. A
 * width on the cell alone gives way when the table is squeezed.
 */
function CheckboxLane({ children }: { children: React.ReactNode }) {
  return <div className="flex w-6 items-center">{children}</div>;
}

function SelectAllCheckbox<TData extends RowData>({
  table,
}: HeaderContext<DataTableFeatures, TData, unknown>) {
  const { selectAllLabel } = useDataTableContext("DataTable's select column");
  const all = table.getIsAllPageRowsSelected();
  const some = table.getIsSomePageRowsSelected();
  return (
    <CheckboxLane>
      <Checkbox
        aria-label={selectAllLabel}
        checked={all ? true : some ? "indeterminate" : false}
        disabled={table.getRowModel().rows.length === 0}
        onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
      />
    </CheckboxLane>
  );
}

function SelectRowCheckbox<TData extends RowData>({
  row,
}: CellContext<DataTableFeatures, TData, unknown>) {
  const { selectRowLabel } = useDataTableContext("DataTable's select column");
  const text = rowText(row);
  const label = selectRowLabel
    ? selectRowLabel(row.original)
    : text === undefined
      ? `Select row ${row.index + 1}`
      : `Select ${text}`;
  return (
    <CheckboxLane>
      <Checkbox
        aria-label={label}
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onCheckedChange={(checked) => row.toggleSelected(checked === true)}
      />
    </CheckboxLane>
  );
}

/**
 * The root of a data table: it holds the rows, the columns and the state of a TanStack Table, and
 * renders its parts in a column: a `DataTableToolbar` above, the `DataTableContent` table, and
 * whatever else reads the same table. Sorting, filters, column visibility, row selection and
 * pagination are each a controlled pair (`sorting` with `onSortingChange`) or held here from a
 * `default…` value; every change reaches its `on…Change` either way, as a value. Keep `data` and
 * `columns` stable (module scope, state or `useMemo`): a new array each render re-derives every
 * row and sends the table back to its first page. A table the reader only reads sets
 * `sortable={false}` and `paginated={false}`: plain headers, and every row on one page.
 */
function DataTable<TData extends RowData>({
  className,
  columns,
  data,
  getRowId,
  selectable = false,
  sortable = true,
  paginated = true,
  selectAllLabel = "Select all rows on this page",
  selectRowLabel,
  sorting: sortingProp,
  defaultSorting = [],
  onSortingChange,
  columnFilters: columnFiltersProp,
  defaultColumnFilters = [],
  onColumnFiltersChange,
  globalFilter: globalFilterProp,
  defaultGlobalFilter = "",
  onGlobalFilterChange,
  columnVisibility: columnVisibilityProp,
  defaultColumnVisibility = {},
  onColumnVisibilityChange,
  rowSelection: rowSelectionProp,
  defaultRowSelection = {},
  onRowSelectionChange,
  pagination: paginationProp,
  defaultPagination = { pageIndex: 0, pageSize: 10 },
  onPaginationChange,
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * The columns, from `createDataTableColumnHelper<TData>()`. A column whose `header` is a string
   * gets a `DataTableColumnHeader` of that title when it can sort.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: DataTableColumnDef<TData, any>[];
  /** The rows. Keep the array stable between renders that do not change it. */
  data: TData[];
  /**
   * A stable id for each row, for selection to follow a row through sorting and paging. Without
   * it a row's id is its index in `data`.
   */
  getRowId?: (row: TData, index: number) => string;
  /**
   * Adds a checkbox column ahead of the others, with a select-all for the rows on the page. A
   * function decides row by row which rows can be selected.
   */
  selectable?: boolean | ((row: TData) => boolean);
  /**
   * Whether the reader can sort the rows. With `false` every header is its title alone, no button
   * and no menu, and the rows keep their order in `data`; `enableSorting: false` does the same for
   * one column.
   */
  sortable?: boolean;
  /**
   * Whether the rows are split into pages, `pagination` deciding which one shows. With `false`
   * every row that matches is on one page: for a table without a `DataTablePagination`, which
   * would otherwise show only its first ten rows.
   */
  paginated?: boolean;
  /** The name of the select-all checkbox in the header. */
  selectAllLabel?: string;
  /**
   * The name of a row's checkbox. By default it is "Select" and the row's first text or number
   * value (`Select Alex Morgan`), or "Select row" and its position in `data`.
   */
  selectRowLabel?: (row: TData) => string;
  /** The sort, to control it. Pair it with `onSortingChange`. */
  sorting?: DataTableSortingState;
  /** The sort a table that is not controlled starts with. */
  defaultSorting?: DataTableSortingState;
  /** Runs with the new sort when the reader picks one. */
  onSortingChange?: (sorting: DataTableSortingState) => void;
  /** Each column's filter value, to control them. Pair it with `onColumnFiltersChange`. */
  columnFilters?: DataTableColumnFiltersState;
  /** The column filters a table that is not controlled starts with. */
  defaultColumnFilters?: DataTableColumnFiltersState;
  /** Runs with the new column filters when one changes. */
  onColumnFiltersChange?: (columnFilters: DataTableColumnFiltersState) => void;
  /** The text every column is searched for, to control it. Pair it with `onGlobalFilterChange`. */
  globalFilter?: string;
  /** The search a table that is not controlled starts with. */
  defaultGlobalFilter?: string;
  /** Runs with the new search text when it changes. */
  onGlobalFilterChange?: (globalFilter: string) => void;
  /** Which columns are shown, to control it. Pair it with `onColumnVisibilityChange`. */
  columnVisibility?: DataTableVisibilityState;
  /** The columns a table that is not controlled starts with hidden (`{ email: false }`). */
  defaultColumnVisibility?: DataTableVisibilityState;
  /** Runs with the new visibility when a column is shown or hidden. */
  onColumnVisibilityChange?: (columnVisibility: DataTableVisibilityState) => void;
  /** The selected rows by id, to control them. Pair it with `onRowSelectionChange`. */
  rowSelection?: DataTableRowSelectionState;
  /** The rows a table that is not controlled starts with selected. */
  defaultRowSelection?: DataTableRowSelectionState;
  /** Runs with the new selection when a row, or the page, is selected or cleared. */
  onRowSelectionChange?: (rowSelection: DataTableRowSelectionState) => void;
  /** The page and its size, to control them. Pair it with `onPaginationChange`. */
  pagination?: DataTablePaginationState;
  /** The page and page size a table that is not controlled starts with. */
  defaultPagination?: DataTablePaginationState;
  /**
   * Runs with the new page and page size. The table returns to its first page when the rows,
   * the sort or a filter change.
   */
  onPaginationChange?: (pagination: DataTablePaginationState) => void;
}) {
  const [sorting, setSorting] = useSlice(sortingProp, defaultSorting, onSortingChange);
  const [columnFilters, setColumnFilters] = useSlice(
    columnFiltersProp,
    defaultColumnFilters,
    onColumnFiltersChange,
  );
  const [globalFilter, setGlobalFilter] = useSlice(
    globalFilterProp,
    defaultGlobalFilter,
    onGlobalFilterChange,
  );
  const [columnVisibility, setColumnVisibility] = useSlice(
    columnVisibilityProp,
    defaultColumnVisibility,
    onColumnVisibilityChange,
  );
  const [rowSelection, setRowSelection] = useSlice(
    rowSelectionProp,
    defaultRowSelection,
    onRowSelectionChange,
  );
  const [pagination, setPagination] = useSlice(
    paginationProp,
    defaultPagination,
    onPaginationChange,
  );

  const withSelect = selectable !== false;
  const allColumns = React.useMemo(() => {
    if (!withSelect) return columns;
    const select: DataTableColumnDef<TData> = {
      id: SELECT_COLUMN_ID,
      header: SelectAllCheckbox,
      cell: SelectRowCheckbox,
      enableSorting: false,
      enableHiding: false,
      enableGlobalFilter: false,
      enableColumnFilter: false,
    };
    return [select, ...columns];
  }, [columns, withSelect]);

  const table = useTable({
    features: dataTableFeatures,
    columns: allColumns,
    data,
    getRowId,
    enableSorting: sortable,
    enableMultiSort: false,
    enableRowSelection:
      typeof selectable === "function"
        ? (row: DataTableRow<TData>) => selectable(row.original)
        : selectable,
    state: {
      sorting: sortable ? sorting : NO_SORT,
      columnFilters,
      globalFilter,
      columnVisibility,
      rowSelection,
      pagination: paginated ? pagination : ALL_ROWS,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
  });

  // A paginated table with more rows than a page and no pager shows its first page and hides the
  // rest with no way to reach them: a 0.6 `Table` ported without `paginated={false}`. Say so once,
  // in development. A pager registers in its own effect, which runs before this one.
  const pagers = React.useRef(0);
  const warned = React.useRef(false);
  const registerPager = React.useCallback(() => {
    pagers.current += 1;
    return () => {
      pagers.current -= 1;
    };
  }, []);
  React.useEffect(() => {
    if (warned.current || !paginated || pagers.current > 0) return;
    if (table.getPrePaginatedRowModel().rows.length <= pagination.pageSize) return;
    if (!isDevelopment()) return;
    warned.current = true;
    console.warn(
      "DataTable: rows past the first page are hidden and no DataTablePagination reaches them. " +
        "Add a DataTablePagination inside DataTableContent, or set paginated={false} to show " +
        "every row.",
    );
  });

  // The context is not generic over the row type; `useDataTable` types it back for its caller.
  const context = {
    table: table as unknown as DataTableInstance<RowData>,
    selectable: withSelect,
    registerPager,
    selectAllLabel,
    selectRowLabel: selectRowLabel as ((row: unknown) => string) | undefined,
  };
  return (
    <DataTableContext.Provider value={context}>
      <div
        data-slot="data-table"
        className={cn("flex w-full flex-col gap-3", className)}
        {...props}
      />
    </DataTableContext.Provider>
  );
}

/**
 * The row above the table: a `DataTableFilter` at the start, which grows to take the line, and at
 * the end whatever acts on the table, a `DataTableViewOptions` or a bulk action. The filter
 * shrinks before anything wraps and the Columns button drops its word below 16rem, so the two share
 * one line on a phone; a second filter wraps under the first when there is no room for both.
 */
function DataTableToolbar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="data-table-toolbar"
      className={cn("@container/toolbar flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  );
}

/**
 * A search field that filters the rows as the reader types: across every text and number column
 * by default (the table's global filter), or in one column when `column` names it. Its `label` is
 * the field's accessible name; Escape and the clear button empty it.
 */
function DataTableFilter({
  className,
  column,
  label = "Filter rows",
  placeholder = "Filter…",
  ...props
}: Omit<
  React.ComponentProps<typeof SearchInput>,
  "value" | "defaultValue" | "onValueChange" | "aria-label"
> & {
  /** The id of the one column to filter. Without it the text is searched for in every column. */
  column?: string;
  /** The field's accessible name, for a field that shows no label of its own. */
  label?: string;
  /** The hint shown while the field is empty. */
  placeholder?: string;
}) {
  const { table } = useDataTableContext("DataTableFilter");
  const target = column === undefined ? undefined : table.getColumn(column);
  if (column !== undefined && !target) {
    throw new Error(`DataTableFilter: the table has no column "${column}".`);
  }
  const value = target ? target.getFilterValue() : table.state.globalFilter;
  return (
    <SearchInput
      data-slot="data-table-filter"
      className={cn("max-w-sm min-w-32 flex-1", className)}
      aria-label={label}
      placeholder={placeholder}
      value={typeof value === "string" ? value : ""}
      onValueChange={(next) =>
        target ? target.setFilterValue(next || undefined) : table.setGlobalFilter(next)
      }
      {...props}
    />
  );
}

/**
 * The menu of the table's columns, each a checkbox that shows or hides it, behind a `Columns`
 * button that sits at the toolbar's far end; in a toolbar narrower than 16rem it shows its icon
 * alone and keeps its name. It lists every column that can hide (all but the
 * select column and one with `enableHiding: false`), by its `meta.label`, its string `header` or
 * its id. The menu stays open while the reader toggles, and Escape closes it. The last column
 * left showing cannot be hidden: its item is disabled, so the table never loses every column.
 */
function DataTableViewOptions({
  className,
  label = "Columns",
  menuLabel = "Toggle columns",
  ...props
}: React.ComponentProps<typeof Button> & {
  /** The trigger's text, and its accessible name. */
  label?: string;
  /** The heading at the top of the menu. */
  menuLabel?: string;
}) {
  const { table } = useDataTableContext("DataTableViewOptions");
  const columns = table.getAllLeafColumns().filter((column) => column.getCanHide());
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          data-slot="data-table-view-options"
          variant="outline"
          className={cn("ms-auto shrink-0", className)}
          {...props}
        >
          <Settings2Icon />
          {/* In a toolbar narrower than 16rem the word is heard, not shown: the button keeps its name. */}
          <span className="@max-3xs/toolbar:sr-only">{label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuLabel>{menuLabel}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {columns.map((column) => (
          <DropdownMenuCheckboxItem
            key={column.id}
            checked={column.getIsVisible()}
            disabled={isLastVisible(column)}
            // Kept open, so several columns can be toggled in one visit.
            onSelect={(event) => event.preventDefault()}
            onCheckedChange={(checked) => column.toggleVisibility(checked === true)}
          >
            {columnLabel(column)}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Whether the column is the only data column still showing: hiding it would leave a table with
 * no columns but the checkboxes, so the parts that hide a column refuse to.
 */
function isLastVisible<TData extends RowData, TValue>(column: DataTableColumn<TData, TValue>) {
  if (!column.getIsVisible()) return false;
  const visible = column.table
    .getVisibleLeafColumns()
    .filter((candidate) => candidate.id !== SELECT_COLUMN_ID);
  return visible.length <= 1;
}

function columnLabel<TData extends RowData>(column: DataTableColumn<TData>): string {
  const header = column.columnDef.header;
  return column.columnDef.meta?.label ?? (typeof header === "string" ? header : column.id);
}

/**
 * A column's header that sorts and hides it: a button with the title and the sort's direction
 * that opens a menu of Ascending, Descending and, when the column can hide, Hide column (disabled
 * on the last column showing). The `th`
 * around it carries `aria-sort` while the column orders the rows. A column that cannot sort shows
 * its title alone. A column whose `header` is a string gets one by itself; write it in a header
 * function to give the title other words than the menu's.
 */
function DataTableColumnHeader<TData extends RowData, TValue = unknown>({
  className,
  column,
  title,
  ascendingLabel = "Ascending",
  descendingLabel = "Descending",
  hideLabel = "Hide column",
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  /** The column the header is for: the `column` of the header function's context. */
  column: DataTableColumn<TData, TValue>;
  /** The column's name, shown in the header and naming its button. */
  title: string;
  /** The menu item that sorts the column from the smallest value up. */
  ascendingLabel?: string;
  /** The menu item that sorts the column from the largest value down. */
  descendingLabel?: string;
  /** The menu item that hides the column. */
  hideLabel?: string;
}) {
  const end = column.columnDef.meta?.align === "end";
  if (!column.getCanSort()) {
    return (
      <div data-slot="data-table-column-header" className={cn("truncate", className)} {...props}>
        {title}
      </div>
    );
  }
  const sorted = column.getIsSorted();
  const Icon =
    sorted === "asc" ? ArrowUpIcon : sorted === "desc" ? ArrowDownIcon : ChevronsUpDownIcon;
  return (
    <div
      data-slot="data-table-column-header"
      className={cn("flex items-center", end && "justify-end", className)}
      {...props}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            // The header's own ink and size, so a sortable title reads like the others; the
            // negative margin puts the title's first letter on the cells' edge.
            className={cn(
              "h-7 gap-1.5 px-2 text-[13px]/5 font-normal text-muted-foreground aria-expanded:text-foreground",
              end ? "-me-2 flex-row-reverse" : "-ms-2",
            )}
          >
            {title}
            <Icon className={cn(!sorted && "opacity-60")} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={end ? "end" : "start"}>
          <DropdownMenuRadioGroup
            value={sorted || ""}
            onValueChange={(value) => column.toggleSorting(value === "desc", false)}
          >
            <DropdownMenuRadioItem value="asc">
              <ArrowUpIcon className="text-muted-foreground" />
              {ascendingLabel}
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="desc">
              <ArrowDownIcon className="text-muted-foreground" />
              {descendingLabel}
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          {column.getCanHide() ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={isLastVisible(column)}
                onSelect={() => column.toggleVisibility(false)}
              >
                <EyeOffIcon className="text-muted-foreground" />
                {hideLabel}
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** The room left between the pinned columns and a control scrolled into view beside them. */
const FOCUS_ROOM = 8;

/** The widest the first data column may be, as a share of the scroller, and still be pinned. */
const PIN_SHARE = 0.4;

/**
 * Measures the pinned columns of the table in `scroller` (their header cells carry `data-pin`):
 * the first data column stays pinned only while it takes at most `PIN_SHARE` of the scroller, so
 * the columns after it always have room (`data-unpinned` otherwise, which lets it scroll), and the
 * scroller's `scroll-padding-inline-start` is the pinned width, so a control that takes focus is
 * scrolled clear of the pinned columns and never hidden under them (WCAG 2.4.11).
 */
function fitPins(scroller: HTMLElement) {
  const head = scroller.querySelector("thead tr");
  const select = head?.querySelector<HTMLElement>(':scope > [data-pin="select"]');
  const first = head?.querySelector<HTMLElement>(':scope > [data-pin="first"]');
  // Fractional widths: a column edge sits between pixels, and the padding must reach it.
  const width = (cell: HTMLElement | null | undefined) => cell?.getBoundingClientRect().width ?? 0;
  const fits = first != null && width(first) <= scroller.clientWidth * PIN_SHARE;
  scroller.toggleAttribute("data-unpinned", !fits);
  const pinned = width(select) + (fits ? width(first) : 0);
  // Plus 8px of room for what draws past a control's box: its 2px focus ring, and a header
  // button's negative margin. The browser snaps the scroll to whole pixels besides.
  scroller.style.scrollPaddingInlineStart = pinned > 0 ? `${pinned + FOCUS_ROOM}px` : "";
}

/**
 * The classes of a cell pinned to the table's start edge while the rest scrolls under it: the
 * checkbox column at the edge, and the first data column beside it (`offset`). A pinned cell is
 * opaque, the card's surface under the tint its row has (`tint`: the header band, or the body
 * row's hover, open-menu and selected states), so nothing that scrolls shows through it. The last
 * pinned column (`edge`) draws a hairline at its end while the scroller is scrolled from its start.
 * Logical properties throughout, so a right-to-left page pins the right edge.
 */
function pinnedCell(kind: "select" | "first", tint: "band" | "row", offset: boolean) {
  return cn(
    // A stacking context of its own, so the tint (z -1) paints over the card and under the content.
    // No transition: pinning follows a measurement, and a reduced-motion frame of fade between the
    // pinned and the scrolling look would only be a flash of the wrong one.
    "sticky z-1 bg-card transition-none before:pointer-events-none before:absolute before:inset-0 before:-z-1",
    "after:pointer-events-none after:absolute after:inset-y-0 after:end-0 after:w-px after:bg-border after:opacity-0",
    offset ? "start-10" : "start-0",
    tint === "band"
      ? "before:bg-muted/40"
      : "group-hover/row:before:bg-muted/40 group-has-aria-expanded/row:before:bg-muted/40 group-data-[state=selected]/row:before:bg-muted/70",
    kind === "first"
      ? // The pinned edge while scrolled; and a first column too wide to pin scrolls like the rest,
        // its row's own tint showing through.
        "group-data-scrolled/scroller:after:opacity-100 group-data-unpinned/scroller:static group-data-unpinned/scroller:bg-transparent group-data-unpinned/scroller:before:hidden group-data-unpinned/scroller:after:hidden"
      : // The checkbox column draws the edge itself when the first column is not pinned beside it.
        "group-data-scrolled/scroller:group-data-unpinned/scroller:after:opacity-100",
  );
}

/**
 * The table itself, a native `<table>` in a bordered card that scrolls it sideways: a header row
 * of the visible columns, a body of the rows on the page, and a summary row when a column has a
 * `footer`. `children` close the card below the horizontal scroller, so a `DataTablePagination`
 * stays in view however far the table scrolls. A sorted column's `th` carries `aria-sort`, a
 * selected row `data-state="selected"`, and a page with no rows one row across every column that
 * says so (`empty`). The checkbox column and the first data column stay pinned to the start edge
 * while the rest scrolls under them, so the column that names a row never leaves. While the table
 * is wider than its card and holds no control Tab reaches, its scroller is a tab stop, a `region`
 * named like the table: by `aria-label`, `aria-labelledby`, its `caption` or the title of a
 * `DataTableFrame` around it. Name a table that can overflow.
 */
function DataTableContent({
  className,
  children,
  caption,
  empty = "No results.",
  ...props
}: Omit<React.ComponentProps<"table">, "children"> & {
  /**
   * What closes the card below the table, outside its horizontal scroller: a
   * `DataTablePagination`.
   */
  children?: React.ReactNode;
  /**
   * One muted line of context under the rows, in the table's `<caption>`: it names the table and
   * its scroll region, for when a heading above would overstate it.
   */
  caption?: React.ReactNode;
  /** What the body says when no row matches: a sentence, or an `Empty` with an action. */
  empty?: React.ReactNode;
}) {
  const { table } = useDataTableContext("DataTableContent");
  const rows = table.getRowModel().rows;
  const visible = table.getVisibleLeafColumns();
  const span = visible.length;
  const hasSelect = visible.some((column) => column.id === SELECT_COLUMN_ID);
  const first = visible.find((column) => column.id !== SELECT_COLUMN_ID);
  const firstData = first?.columnDef.meta?.pinned === false ? undefined : first?.id;
  const labelColumn = first?.id;
  // A summary row only when a visible column writes one.
  const summarised = visible.some((column) => column.columnDef.footer !== undefined);
  /** The classes that pin the column, or none for a column that scrolls. */
  const pin = (id: string, tint: "band" | "row") =>
    id === SELECT_COLUMN_ID
      ? pinnedCell("select", tint, false)
      : id === firstData
        ? pinnedCell("first", tint, hasSelect)
        : undefined;
  /** What the header cell tells `fitPins` it is. */
  const pinOf = (id: string) =>
    id === SELECT_COLUMN_ID ? "select" : id === firstData ? "first" : undefined;
  return (
    <Table data-slot="data-table-content" className={className} footer={children} {...props}>
      {caption ? <TableCaption>{caption}</TableCaption> : null}
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header) => {
              const column = header.column;
              const sorted = column.getIsSorted();
              const definition = column.columnDef.header;
              return (
                <TableHead
                  key={header.id}
                  data-pin={pinOf(column.id)}
                  colSpan={header.colSpan > 1 ? header.colSpan : undefined}
                  aria-sort={
                    sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined
                  }
                  className={cn(
                    column.id === SELECT_COLUMN_ID && "w-10",
                    column.columnDef.meta?.align === "end" && "text-end",
                    pin(column.id, "band"),
                  )}
                >
                  {header.isPlaceholder ? null : typeof definition === "string" ? (
                    <DataTableColumnHeader column={column} title={definition} />
                  ) : (
                    <FlexRender header={header} />
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {rows.length > 0 ? (
          rows.map((row) => (
            <TableRow
              key={row.id}
              data-state={row.getIsSelected() ? "selected" : undefined}
              className="group/row"
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  data-pin={pinOf(cell.column.id)}
                  className={cn(
                    cell.column.columnDef.meta?.align === "end" && "text-end tabular-nums",
                    pin(cell.column.id, "row"),
                  )}
                >
                  <FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={span} className="h-24 text-center text-muted-foreground">
              {empty}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
      {summarised ? (
        <TableFooter>
          {table.getFooterGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((footer) => {
                const className = cn(
                  footer.column.columnDef.meta?.align === "end" && "text-end",
                  pin(footer.column.id, "band"),
                );
                const content = footer.isPlaceholder ? null : <FlexRender footer={footer} />;
                // The first data column's cell labels the row: its header, in muted ink at normal
                // weight, past an empty checkbox cell.
                return footer.column.id === labelColumn ? (
                  <th
                    key={footer.id}
                    data-pin={pinOf(footer.column.id)}
                    scope="row"
                    data-slot="table-cell"
                    colSpan={footer.colSpan > 1 ? footer.colSpan : undefined}
                    className={cn(
                      "px-3 text-start align-middle font-normal whitespace-nowrap text-muted-foreground first:ps-4 last:pe-4",
                      className,
                    )}
                  >
                    {content}
                  </th>
                ) : (
                  <TableCell
                    key={footer.id}
                    data-pin={pinOf(footer.column.id)}
                    colSpan={footer.colSpan > 1 ? footer.colSpan : undefined}
                    className={className}
                  >
                    {content}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableFooter>
      ) : null}
    </Table>
  );
}

function PagerButton({
  label,
  disabled,
  onClick,
  className,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
          // Dim the glyph, not the button: an opacity would fade the shared
          // border too and break the group's outline.
          className={cn(
            "text-muted-foreground hover:text-foreground disabled:text-muted-foreground/40 disabled:opacity-100 [&_svg]:stroke-[1.75]",
            className,
          )}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * The footer of the table, wired to it, below the horizontal scroller so it never scrolls out of
 * view. On the left, how many rows are selected when the table is `selectable` (`2 of 45
 * selected`), or else the range of the rows that match (`11–20 of 45`), a polite live region that
 * announces a filter or a page change; with one page it is a count (`8 runs`). On the right the
 * pager, which follows the table's width, not the screen's: a narrow table shows the position
 * (`2/5`) with previous and next; from 28rem the position reads `Page 2 of 5` and first and last
 * join; from 42rem Rows per page joins too. Picking a page size returns to the first page. Every
 * word it draws is a prop.
 */
function DataTablePagination({
  className,
  unit = "rows",
  pageSizeOptions = [10, 20, 50, 100],
  loading = false,
  selectionLabel = (selected, total) => `${selected} of ${total} selected`,
  rowsPerPageLabel = "Rows per page",
  pageLabel = "Page",
  ofLabel = "of",
  paginationLabel = "Pagination",
  firstPageLabel = "First page",
  previousPageLabel = "Previous page",
  nextPageLabel = "Next page",
  lastPageLabel = "Last page",
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** The noun after the count when there is one page: `8 runs`. */
  unit?: string;
  /** The choices in the rows-per-page select; the table's page size should be one of them. */
  pageSizeOptions?: number[];
  /**
   * The count is still loading: the range and the page number become skeletons and the pager is
   * disabled, so the reader cannot page toward a total that is not known yet.
   */
  loading?: boolean;
  /**
   * The words for the selection, from the count of selected rows and of the rows that match, shown
   * on the left of a `selectable` table in place of the range.
   */
  selectionLabel?: (selected: number, total: number) => string;
  /** The words beside the rows-per-page select, and its accessible name. */
  rowsPerPageLabel?: string;
  /** The word before the page position (`Page 2 of 13`). */
  pageLabel?: string;
  /** The word between a position and its total, in the range and in the page position. */
  ofLabel?: string;
  /** The accessible name of the group of pager buttons. */
  paginationLabel?: string;
  /** The name, and tooltip, of the button that goes to the first page. */
  firstPageLabel?: string;
  /** The name, and tooltip, of the button that goes to the previous page. */
  previousPageLabel?: string;
  /** The name, and tooltip, of the button that goes to the next page. */
  nextPageLabel?: string;
  /** The name, and tooltip, of the button that goes to the last page. */
  lastPageLabel?: string;
}) {
  const { table, selectable, registerPager } = useDataTableContext("DataTablePagination");
  React.useEffect(() => registerPager(), [registerPager]);
  const { pageIndex, pageSize } = table.state.pagination;
  const page = pageIndex + 1;
  const pageCount = table.getPageCount();
  const total = table.getPrePaginatedRowModel().rows.length;
  const from = total === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const paged = pageCount > 1;
  const first = page <= 1;
  const last = page >= pageCount;
  const skeleton = (width: string) => (
    <Skeleton className={cn("h-3.5 shrink-0 rounded-mark bg-muted-foreground/20", width)} />
  );

  return (
    <div
      data-slot="data-table-pagination"
      className={cn("@container/pager border-t bg-muted/40 text-[13px]/5 tabular-nums", className)}
      {...props}
    >
      <div className="flex h-12 items-center justify-between gap-3 px-4 @md/pager:gap-4">
        <div className="flex min-w-0 items-center gap-1 text-muted-foreground">
          {selectable ? (
            <p className="truncate">
              {selectionLabel(
                table.getFilteredSelectedRowModel().rows.length,
                table.getFilteredRowModel().rows.length,
              )}
            </p>
          ) : null}
          {/* The range stays a live region beside a selection count, heard and not shown. */}
          <div
            aria-live="polite"
            className={cn("flex items-center gap-1 whitespace-nowrap", selectable && "sr-only")}
          >
            {loading ? (
              skeleton("w-24")
            ) : paged ? (
              <>
                <span className="text-foreground">
                  {from}–{to}
                </span>
                {ofLabel}
                <span className="text-foreground">{total}</span>
              </>
            ) : (
              <>
                <span className="text-foreground">{total}</span>
                {unit}
              </>
            )}
          </div>
        </div>
        {paged || loading ? (
          <TooltipProvider>
            <div className="flex shrink-0 items-center gap-3 text-muted-foreground @md/pager:gap-5">
              <div className="hidden items-center gap-2 whitespace-nowrap @2xl/pager:flex">
                <span>{rowsPerPageLabel}</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(value) =>
                    table.setPagination({ pageIndex: 0, pageSize: Number(value) })
                  }
                >
                  <SelectTrigger aria-label={rowsPerPageLabel} className="text-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    {pageSizeOptions.map((option) => (
                      <SelectItem key={option} value={String(option)}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* A fixed lane from 28rem, so the pager doesn't shift as the page number grows a digit. */}
              <div className="flex shrink-0 items-center justify-end gap-1 whitespace-nowrap @md/pager:w-24">
                {loading ? (
                  <>
                    <span className="hidden @md/pager:inline">{pageLabel}</span>
                    {skeleton("w-8 @md/pager:w-12")}
                  </>
                ) : (
                  <>
                    <span className="sr-only">
                      {pageLabel} {page} {ofLabel} {pageCount}
                    </span>
                    <span aria-hidden="true" className="@md/pager:hidden">
                      <span className="text-foreground">{page}</span>/{pageCount}
                    </span>
                    <span aria-hidden="true" className="hidden gap-1 @md/pager:flex">
                      {pageLabel}
                      <span className="text-foreground">{page}</span>
                      {ofLabel}
                      <span className="text-foreground">{pageCount}</span>
                    </span>
                  </>
                )}
              </div>
              {/* First and last join from 28rem; until then previous and next are the group's ends. */}
              <ButtonGroup aria-label={paginationLabel}>
                <PagerButton
                  label={firstPageLabel}
                  disabled={loading || first}
                  onClick={() => table.setPageIndex(0)}
                  className="hidden @md/pager:inline-flex"
                >
                  <ChevronsLeftIcon className="cn-rtl-flip" />
                </PagerButton>
                <PagerButton
                  label={previousPageLabel}
                  disabled={loading || first}
                  onClick={() => table.setPageIndex(pageIndex - 1)}
                  className="@max-md/pager:rounded-s-control! @max-md/pager:border-s!"
                >
                  <ChevronLeftIcon className="cn-rtl-flip" />
                </PagerButton>
                <PagerButton
                  label={nextPageLabel}
                  disabled={loading || last}
                  onClick={() => table.setPageIndex(pageIndex + 1)}
                  className="@max-md/pager:rounded-e-control! @max-md/pager:border-e!"
                >
                  <ChevronRightIcon className="cn-rtl-flip" />
                </PagerButton>
                <PagerButton
                  label={lastPageLabel}
                  disabled={loading || last}
                  onClick={() => table.setPageIndex(pageCount - 1)}
                  className="hidden @md/pager:inline-flex"
                >
                  <ChevronsRightIcon className="cn-rtl-flip" />
                </PagerButton>
              </ButtonGroup>
            </div>
          </TooltipProvider>
        ) : null}
      </div>
    </div>
  );
}

/**
 * How many of the rows that match are selected: `2 of 45 selected`. For the toolbar or a
 * `DataTableFrameHeader`; a bulk action beside it reads the same selection from `useDataTable`.
 */
function DataTableSelectionCount({
  className,
  label = (selected, total) => `${selected} of ${total} selected`,
  ...props
}: Omit<React.ComponentProps<"p">, "children"> & {
  /** The words, from the count of selected rows and of the rows that match the filters. */
  label?: (selected: number, total: number) => string;
}) {
  const { table } = useDataTableContext("DataTableSelectionCount");
  return (
    <p
      data-slot="data-table-selection-count"
      className={cn("text-[13px]/5 text-muted-foreground tabular-nums", className)}
      {...props}
    >
      {label(
        table.getFilteredSelectedRowModel().rows.length,
        table.getFilteredRowModel().rows.length,
      )}
    </p>
  );
}

export {
  DataTable,
  DataTableFrame,
  DataTableFrameHeader,
  DataTableFrameTitle,
  DataTableToolbar,
  DataTableFilter,
  DataTableViewOptions,
  DataTableColumnHeader,
  DataTableContent,
  DataTablePagination,
  DataTableSelectionCount,
  createDataTableColumnHelper,
  useDataTable,
};
export type {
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
};
