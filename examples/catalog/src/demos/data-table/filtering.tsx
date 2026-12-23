import {
  DataTable,
  DataTableContent,
  DataTableFilter,
  DataTablePagination,
  DataTableToolbar,
  createDataTableColumnHelper,
} from "@robomous/ui-core/data-table";

type Member = { name: string; email: string; team: string; role: string };

const MEMBERS: Member[] = [
  { name: "Alex Morgan", email: "alex.morgan@example.com", team: "Perception", role: "Admin" },
  { name: "Sam Rivera", email: "sam.rivera@example.com", team: "Platform", role: "Editor" },
  { name: "Jordan Lee", email: "jordan.lee@example.com", team: "Perception", role: "Viewer" },
  { name: "Casey Kim", email: "casey.kim@example.com", team: "Labeling", role: "Editor" },
  { name: "Riley Chen", email: "riley.chen@example.com", team: "Platform", role: "Viewer" },
  { name: "Avery Patel", email: "avery.patel@example.com", team: "Labeling", role: "Admin" },
];

const column = createDataTableColumnHelper<Member>();
const columns = column.columns([
  column.accessor("name", { header: "Name" }),
  column.accessor("email", { header: "Email" }),
  column.accessor("team", { header: "Team" }),
  column.accessor("role", { header: "Role" }),
]);

/** `DataTableFilter` searches every column by default; `column` narrows it to one. The count in the footer announces itself. */
export default function Filtering() {
  return (
    <DataTable className="max-w-2xl" columns={columns} data={MEMBERS}>
      <DataTableToolbar>
        <DataTableFilter label="Search members" placeholder="Search members…" />
        <DataTableFilter column="team" label="Filter by team" placeholder="Team…" />
      </DataTableToolbar>
      <DataTableContent aria-label="Members">
        <DataTablePagination unit="members" />
      </DataTableContent>
    </DataTable>
  );
}
