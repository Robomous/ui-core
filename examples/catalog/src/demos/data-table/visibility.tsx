import {
  DataTable,
  DataTableContent,
  DataTableToolbar,
  DataTableViewOptions,
  createDataTableColumnHelper,
} from "@robomous/ui-core/data-table";

type Camera = { id: string; site: string; resolution: string; fps: number; firmware: string };

const CAMERAS: Camera[] = [
  { id: "cam-01", site: "Monterrey", resolution: "1920×1080", fps: 30, firmware: "4.2.1" },
  { id: "cam-02", site: "Monterrey", resolution: "2560×1440", fps: 25, firmware: "4.2.1" },
  { id: "cam-03", site: "Guadalajara", resolution: "1920×1080", fps: 60, firmware: "4.1.7" },
  { id: "cam-04", site: "Mexico City", resolution: "3840×2160", fps: 15, firmware: "4.2.0" },
];

const column = createDataTableColumnHelper<Camera>();
const columns = column.columns([
  column.accessor("id", {
    header: "Camera",
    cell: (info) => <span className="font-mono">{info.getValue()}</span>,
    // Always shown: it names the row.
    enableHiding: false,
  }),
  column.accessor("site", { header: "Site" }),
  column.accessor("resolution", { header: "Resolution", enableSorting: false }),
  column.accessor("fps", { header: "FPS", meta: { align: "end" } }),
  column.accessor("firmware", { header: "Firmware", enableSorting: false }),
]);

/** `DataTableViewOptions` lists every column that can hide; `defaultColumnVisibility` starts one hidden. */
export default function Visibility() {
  return (
    <DataTable
      className="max-w-2xl"
      columns={columns}
      data={CAMERAS}
      defaultColumnVisibility={{ firmware: false }}
    >
      <DataTableToolbar>
        <DataTableViewOptions />
      </DataTableToolbar>
      <DataTableContent aria-label="Cameras" />
    </DataTable>
  );
}
