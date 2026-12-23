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
  ChevronsUpDownIcon,
  EyeOffIcon,
  Settings2Icon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/button";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TablePagination,
  TableRow,
} from "@/components/table";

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

/** The id of the checkbox column `selectable` adds ahead of the caller's columns. */
const SELECT_COLUMN_ID = "data-table-select";

const DataTableContext = React.createContext<{
  table: DataTableInstance<RowData>;
  selectAllLabel: string;
  selectRowLabel?: (row: unknown) => string;
} | null>(null);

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

function SelectAllCheckbox<TData extends RowData>({
  table,
}: HeaderContext<DataTableFeatures, TData, unknown>) {
  const { selectAllLabel } = useDataTableContext("DataTable's select column");
  const all = table.getIsAllPageRowsSelected();
  const some = table.getIsSomePageRowsSelected();
  return (
    <Checkbox
      aria-label={selectAllLabel}
      checked={all ? true : some ? "indeterminate" : false}
      disabled={table.getRowModel().rows.length === 0}
      onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
    />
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
    <Checkbox
      aria-label={label}
      checked={row.getIsSelected()}
      disabled={!row.getCanSelect()}
      onCheckedChange={(checked) => row.toggleSelected(checked === true)}
    />
  );
}

/**
 * The root of a data table: it holds the rows, the columns and the state of a TanStack Table, and
 * renders its parts in a column: a `DataTableToolbar` above, the `DataTableContent` table, and
 * whatever else reads the same table. Sorting, filters, column visibility, row selection and
 * pagination are each a controlled pair (`sorting` with `onSortingChange`) or held here from a
 * `default…` value; every change reaches its `on…Change` either way, as a value. Keep `data` and
 * `columns` stable (module scope, state or `useMemo`): a new array each render re-derives every
 * row and sends the table back to its first page.
 */
function DataTable<TData extends RowData>({
  className,
  columns,
  data,
  getRowId,
  selectable = false,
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
    enableMultiSort: false,
    enableRowSelection:
      typeof selectable === "function"
        ? (row: DataTableRow<TData>) => selectable(row.original)
        : selectable,
    state: { sorting, columnFilters, globalFilter, columnVisibility, rowSelection, pagination },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
  });

  // The context is not generic over the row type; `useDataTable` types it back for its caller.
  const context = {
    table: table as unknown as DataTableInstance<RowData>,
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
 * The row above the table: a `DataTableFilter` at the start, and at the end whatever acts on the
 * table, a `DataTableViewOptions` or a bulk action. It wraps on a narrow screen.
 */
function DataTableToolbar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="data-table-toolbar"
      className={cn("flex flex-wrap items-center gap-2", className)}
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
      className={cn("max-w-sm min-w-48 flex-1", className)}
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
 * button that sits at the toolbar's far end. It lists every column that can hide (all but the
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
          className={cn("ms-auto", className)}
          {...props}
        >
          <Settings2Icon />
          {label}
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

/**
 * The table itself: a `Table` with a header row of the visible columns, a body of the rows on the
 * page, and `children` after the body, for a `DataTablePagination`. A sorted column's `th` carries
 * `aria-sort`, a selected row `data-state="selected"`, and a page with no rows one row across every
 * column that says so (`empty`). It is named like a `Table`: an `aria-label`, `aria-labelledby`, a
 * `TableCaption` among its children or the title of a `TableFrame` around it.
 */
function DataTableContent({
  className,
  children,
  empty = "No results.",
  ...props
}: React.ComponentProps<typeof Table> & {
  /** What the body says when no row matches: a sentence, or an `Empty` with an action. */
  empty?: React.ReactNode;
}) {
  const { table } = useDataTableContext("DataTableContent");
  const rows = table.getRowModel().rows;
  const span = table.getVisibleLeafColumns().length;
  return (
    <Table data-slot="data-table-content" className={className} {...props}>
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
                  colSpan={header.colSpan > 1 ? header.colSpan : undefined}
                  aria-sort={
                    sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined
                  }
                  className={cn(
                    column.id === SELECT_COLUMN_ID && "w-10",
                    column.columnDef.meta?.align === "end" && "text-end",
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
            <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
              {row.getVisibleCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className={cn(
                    cell.column.columnDef.meta?.align === "end" && "text-end tabular-nums",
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
      {children}
    </Table>
  );
}

/**
 * `TablePagination`, wired to the table: the range of the rows that match, Rows per page, the page
 * position and first / previous / next / last. Picking a page size returns to the first page. With
 * one page it is a count of the matching rows. Its range is a polite live region, so a filter or a
 * page change announces the new count. Every word it draws is a `TablePagination` prop.
 */
function DataTablePagination({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof TablePagination>,
  "page" | "pageCount" | "pageSize" | "total" | "onPageChange" | "onPageSizeChange" | "colSpan"
>) {
  const { table } = useDataTableContext("DataTablePagination");
  const { pageIndex, pageSize } = table.state.pagination;
  return (
    <TablePagination
      data-slot="data-table-pagination"
      className={className}
      colSpan={table.getVisibleLeafColumns().length}
      page={pageIndex + 1}
      pageCount={table.getPageCount()}
      pageSize={pageSize}
      total={table.getPrePaginatedRowModel().rows.length}
      onPageChange={(page) => table.setPageIndex(page - 1)}
      onPageSizeChange={(size) => table.setPagination({ pageIndex: 0, pageSize: size })}
      {...props}
    />
  );
}

/**
 * How many of the rows that match are selected: `2 of 45 selected`. For the toolbar or a
 * `TableFrameHeader`; a bulk action beside it reads the same selection from `useDataTable`.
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
