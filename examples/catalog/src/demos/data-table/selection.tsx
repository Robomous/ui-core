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
