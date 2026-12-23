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
