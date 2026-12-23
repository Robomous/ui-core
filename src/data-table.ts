/**
 * `@robomous/ui-core/data-table` — DataTable, a table that sorts, filters, hides columns, selects
 * rows and pages, built on TanStack Table v9 and drawn with this package's Table.
 *
 * ```ts
 * import {
 *   DataTable,
 *   DataTableContent,
 *   createDataTableColumnHelper,
 * } from "@robomous/ui-core/data-table";
 * ```
 *
 * It is a subpath, not part of the main entry, because it is the one component with a dependency
 * the consumer installs: `@tanstack/react-table` is an optional peer dependency. An app that never
 * imports this entry never needs TanStack Table, and the main entry imports nothing from it
 * (`tests/package/consumer.test.ts` walks the built graph to hold that). An app that does import
 * it adds `@tanstack/react-table@^9` beside this package.
 *
 * The column helper and the types a column definition needs are exported here, bound to the
 * features DataTable registers, so a consumer writes its columns without importing TanStack.
 */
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
} from "./components/data-table.js";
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
} from "./components/data-table.js";
