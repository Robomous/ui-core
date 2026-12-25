import {
  DataTable,
  DataTableContent,
  DataTablePagination,
  Skeleton,
  createDataTableColumnHelper,
} from "@robomous/ui-core";

type Placeholder = { key: number };

// Three rows that hold the layout until the data arrives.
const PLACEHOLDERS: Placeholder[] = [{ key: 0 }, { key: 1 }, { key: 2 }];

const column = createDataTableColumnHelper<Placeholder>();
const columns = column.columns([
  column.display({ id: "id", header: "ID", cell: () => <Skeleton className="h-4 w-8" /> }),
  column.display({ id: "name", header: "Name", cell: () => <Skeleton className="h-4 w-24" /> }),
  column.display({ id: "role", header: "Role", cell: () => <Skeleton className="h-4 w-16" /> }),
]);

/** While rows load, keep the header and the card and fill the body with skeletons; `loading` does the same for the footer. */
export default function Loading() {
  return (
    <DataTable
      className="max-w-md"
      columns={columns}
      data={PLACEHOLDERS}
      sortable={false}
      paginated={false}
    >
      <DataTableContent aria-label="Members" aria-busy="true">
        <DataTablePagination loading />
      </DataTableContent>
    </DataTable>
  );
}
