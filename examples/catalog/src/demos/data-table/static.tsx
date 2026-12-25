import { DataTable, DataTableContent, createDataTableColumnHelper } from "@robomous/ui-core";

type Line = { item: string; qty: number; price: number };

const LINES: Line[] = [
  { item: "Item 1", qty: 2, price: 20 },
  { item: "Item 2", qty: 1, price: 15.5 },
  { item: "Item 3", qty: 4, price: 32 },
];

const money = (value: number) => `$${value.toFixed(2)}`;

const column = createDataTableColumnHelper<Line>();
const columns = column.columns([
  // A column's `footer` writes the summary row: the first cell reads as its label.
  column.accessor("item", { header: "Item", footer: "Total" }),
  column.accessor("qty", { header: "Qty", meta: { align: "end" } }),
  column.accessor("price", {
    header: "Price",
    cell: (info) => money(info.getValue()),
    // The footer reads the rows that match, so a filter would change the total with them.
    footer: ({ table }) =>
      money(table.getFilteredRowModel().rows.reduce((sum, row) => sum + row.original.price, 0)),
    meta: { align: "end" },
  }),
]);

/** A table the reader only reads: `sortable={false}` and `paginated={false}`, a summary row from the columns' `footer` and a `caption` that names it. */
export default function Static() {
  return (
    <DataTable
      className="max-w-md"
      columns={columns}
      data={LINES}
      sortable={false}
      paginated={false}
    >
      <DataTableContent caption="Items in the current order." />
    </DataTable>
  );
}
