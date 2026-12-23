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
