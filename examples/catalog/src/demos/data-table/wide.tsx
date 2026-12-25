import { DataTable, DataTableContent, createDataTableColumnHelper } from "@robomous/ui-core";

type Member = {
  id: string;
  name: string;
  email: string;
  role: string;
  team: string;
  location: string;
  created: string;
  updated: string;
};

const MEMBERS: Member[] = [
  ["1", "Item 1", "alex.morgan@example.com", "Admin", "Team A", "Mexico City", "Jan 12", "Mar 3"],
  ["2", "Item 2", "sam.rivera@example.com", "Editor", "Team B", "Monterrey", "Feb 4", "Mar 9"],
  ["3", "Item 3", "jordan.lee@example.com", "Viewer", "Team A", "Guadalajara", "Feb 20", "Mar 14"],
].map(([id, name, email, role, team, location, created, updated]) => ({
  id: id!,
  name: name!,
  email: email!,
  role: role!,
  team: team!,
  location: location!,
  created: created!,
  updated: updated!,
}));

const column = createDataTableColumnHelper<Member>();
const columns = column.columns([
  column.accessor("id", {
    header: "ID",
    cell: (info) => <span className="font-mono">{info.getValue()}</span>,
  }),
  column.accessor("name", { header: "Name" }),
  column.accessor("email", { header: "Email" }),
  column.accessor("role", { header: "Role" }),
  column.accessor("team", { header: "Team" }),
  column.accessor("location", { header: "Location" }),
  column.accessor("created", { header: "Created" }),
  column.accessor("updated", { header: "Updated" }),
]);

/** More columns than fit scroll inside the card, the first one pinned; with no control in it, the scroller is a named tab stop the arrow keys scroll. */
export default function Wide() {
  return (
    <DataTable
      className="max-w-xl"
      columns={columns}
      data={MEMBERS}
      sortable={false}
      paginated={false}
    >
      <DataTableContent aria-label="Wide table" />
    </DataTable>
  );
}
