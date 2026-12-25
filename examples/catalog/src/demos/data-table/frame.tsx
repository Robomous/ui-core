import {
  Badge,
  DataTable,
  DataTableContent,
  DataTableFrame,
  DataTableFrameHeader,
  DataTableFrameTitle,
  DataTableSelectionCount,
  createDataTableColumnHelper,
} from "@robomous/ui-core";
import { CalendarCheckIcon, MailIcon, TagIcon, UserIcon } from "@robomous/ui-core/icons";

type Person = {
  id: string;
  name: string;
  email: string;
  state: "info" | "quiet" | "success";
  label: string;
};

const PEOPLE: Person[] = [
  {
    id: "1",
    name: "Alex Morgan",
    email: "alex.morgan@example.com",
    state: "info",
    label: "Active",
  },
  { id: "2", name: "Sam Rivera", email: "sam.rivera@example.com", state: "quiet", label: "Away" },
  { id: "3", name: "Jordan Lee", email: "jordan.lee@example.com", state: "success", label: "Done" },
  { id: "4", name: "Casey Kim", email: "casey.kim@example.com", state: "info", label: "Active" },
];

const column = createDataTableColumnHelper<Person>();
const columns = column.columns([
  // A header function sets a leading icon before the title; `meta.label` names it in words.
  column.accessor("name", {
    header: () => (
      <>
        <UserIcon />
        Name
      </>
    ),
    meta: { label: "Name" },
  }),
  column.accessor("label", {
    header: () => (
      <>
        <TagIcon />
        Status
      </>
    ),
    cell: (info) => <Badge variant={info.row.original.state}>{info.getValue()}</Badge>,
    meta: { label: "Status" },
  }),
  column.accessor("email", {
    header: () => (
      <>
        <MailIcon />
        Email
      </>
    ),
    meta: { label: "Email" },
  }),
  column.display({
    id: "seen",
    header: () => (
      <>
        <CalendarCheckIcon />
        Last seen
      </>
    ),
    // Context, not data: muted ink.
    cell: () => <span className="text-muted-foreground">Today, 10:30 AM</span>,
    meta: { label: "Last seen" },
  }),
]);

/** `DataTableFrame` seats the table on a muted tray under its title, which names the table; header icons, a tinted `Badge` and a muted last column. */
export default function Frame() {
  return (
    <DataTable
      className="max-w-3xl"
      columns={columns}
      data={PEOPLE}
      getRowId={(person) => person.id}
      selectable
      sortable={false}
      paginated={false}
      selectAllLabel="Select all"
    >
      <DataTableFrame>
        <DataTableFrameHeader>
          <DataTableFrameTitle>Members</DataTableFrameTitle>
          <DataTableSelectionCount
            className="text-[13px]/5"
            label={(selected) => `${selected} selected`}
          />
        </DataTableFrameHeader>
        <DataTableContent />
      </DataTableFrame>
    </DataTable>
  );
}
