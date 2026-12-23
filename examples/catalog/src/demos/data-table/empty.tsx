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
