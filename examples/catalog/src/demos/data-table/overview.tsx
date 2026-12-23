import { Badge } from "@robomous/ui-core";
import {
  DataTable,
  DataTableContent,
  DataTableFilter,
  DataTablePagination,
  DataTableSelectionCount,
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

/** Every part at once: a search across the columns, the selection count, the column menu, sortable headers, a checkbox per row and the pager. */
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
        <DataTableSelectionCount />
        <DataTableViewOptions />
      </DataTableToolbar>
      <DataTableContent aria-label="Training runs">
        <DataTablePagination unit="runs" />
      </DataTableContent>
    </DataTable>
  );
}
