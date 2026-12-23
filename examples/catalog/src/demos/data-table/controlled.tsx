import {
  DataTable,
  DataTableContent,
  DataTablePagination,
  createDataTableColumnHelper,
  type DataTablePaginationState,
  type DataTableRowSelectionState,
  type DataTableSortingState,
} from "@robomous/ui-core/data-table";
import { useState } from "react";

type Job = { id: string; queue: string; minutes: number };

const JOBS: Job[] = Array.from({ length: 12 }, (_, i) => ({
  id: `job-${String(301 + i)}`,
  queue: ["export", "train", "label"][i % 3]!,
  minutes: ((i * 17) % 40) + 3,
}));

const column = createDataTableColumnHelper<Job>();
const columns = column.columns([
  column.accessor("id", {
    header: "Job",
    cell: (info) => <span className="font-mono">{info.getValue()}</span>,
  }),
  column.accessor("queue", { header: "Queue" }),
  column.accessor("minutes", { header: "Minutes", meta: { align: "end" } }),
]);

/** Each slice can live in your state: pass the value and its `on…Change`, and the table follows it. */
export default function Controlled() {
  const [sorting, setSorting] = useState<DataTableSortingState>([{ id: "minutes", desc: true }]);
  const [pagination, setPagination] = useState<DataTablePaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });
  const [rowSelection, setRowSelection] = useState<DataTableRowSelectionState>({});
  const sorted = sorting[0];

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <DataTable
        columns={columns}
        data={JOBS}
        getRowId={(job) => job.id}
        selectable
        sorting={sorting}
        onSortingChange={setSorting}
        pagination={pagination}
        onPaginationChange={setPagination}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
      >
        <DataTableContent aria-label="Jobs">
          <DataTablePagination unit="jobs" pageSizeOptions={[5, 10]} />
        </DataTableContent>
      </DataTable>
      <p className="text-[13px] text-muted-foreground tabular-nums">
        {sorted
          ? `Sorted by ${sorted.id}, ${sorted.desc ? "descending" : "ascending"}`
          : "Unsorted"}
        {" · "}page {pagination.pageIndex + 1}
        {" · "}
        {Object.keys(rowSelection).join(", ") || "nothing selected"}
      </p>
    </div>
  );
}
