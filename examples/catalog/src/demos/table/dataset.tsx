import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@robomous/ui-core";

const rows = [
  ["1", "Item 1", "alex.morgan@example.com", "Admin", "Team A", "Mexico City", "Jan 12", "Mar 3"],
  ["2", "Item 2", "sam.rivera@example.com", "Editor", "Team B", "Monterrey", "Feb 4", "Mar 9"],
  ["3", "Item 3", "jordan.lee@example.com", "Viewer", "Team A", "Guadalajara", "Feb 20", "Mar 14"],
];

/** `Table` is its own `overflow-x-auto` frame, so extra columns scroll inside it instead of squeezing the page. */
export default function Dataset() {
  return (
    <div className="w-full max-w-xl">
      <Table aria-label="Wide table">
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Team</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(([id, ...cells]) => (
            <TableRow key={id}>
              <TableCell className="font-mono">{id}</TableCell>
              {cells.map((cell) => (
                <TableCell key={cell}>{cell}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
