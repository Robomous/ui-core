import {
  DataTable,
  DataTableContent,
  Skeleton,
  createDataTableColumnHelper,
} from "@robomous/ui-core";

type Placeholder = { key: number };

const ROWS: Placeholder[] = [{ key: 0 }, { key: 1 }, { key: 2 }, { key: 3 }];

const column = createDataTableColumnHelper<Placeholder>();
const columns = column.columns([
  column.display({ id: "name", header: "Name", cell: () => <Skeleton className="h-4 w-16" /> }),
  column.display({ id: "email", header: "Email", cell: () => <Skeleton className="h-4 w-28" /> }),
  column.display({
    id: "status",
    header: "Status",
    cell: () => <Skeleton className="h-5 w-16 rounded-mark" />,
  }),
  column.display({
    id: "amount",
    header: "Amount",
    cell: () => <Skeleton className="ms-auto h-4 w-10" />,
    meta: { align: "end" },
  }),
]);

/** Keep the real header and replace only the cells that wait on data, so the columns don't move later. */
export default function TableSkeleton() {
  return (
    <DataTable
      className="max-w-lg"
      columns={columns}
      data={ROWS}
      sortable={false}
      paginated={false}
    >
      <DataTableContent aria-label="Payments" aria-busy="true" />
    </DataTable>
  );
}
