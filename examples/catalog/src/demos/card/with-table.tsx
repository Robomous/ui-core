import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataTable,
  DataTableContent,
  createDataTableColumnHelper,
} from "@robomous/ui-core";

type Member = { name: string; role: string };

const MEMBERS: Member[] = [
  { name: "Alex Morgan", role: "Owner" },
  { name: "Sam Rivera", role: "Admin" },
  { name: "Jordan Lee", role: "Member" },
];

const column = createDataTableColumnHelper<Member>();
const columns = column.columns([
  column.accessor("name", { header: "Name" }),
  column.accessor("role", { header: "Role" }),
]);

/** `CardContent` is where a `DataTable` usually lives: the card's padding stays out of the table's cells. */
export default function WithTable() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Members</CardTitle>
        <CardDescription>People with access to this workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={MEMBERS} sortable={false} paginated={false}>
          <DataTableContent aria-label="Members" />
        </DataTable>
      </CardContent>
    </Card>
  );
}
