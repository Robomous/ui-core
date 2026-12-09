import {
  Button,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";
import { useState } from "react";

const rows = [
  { id: "1", name: "Item 1", role: "Admin" },
  { id: "2", name: "Item 2", role: "Editor" },
  { id: "3", name: "Item 3", role: "Viewer" },
  { id: "4", name: "Item 4", role: "Viewer" },
];

/** Set `data-state="selected"` on the row and it takes the selected surface; the header checkbox goes indeterminate. */
export default function Selectable() {
  const [selected, setSelected] = useState<string[]>(["2"]);
  const all = selected.length === rows.length;

  function toggle(id: string, checked: boolean) {
    setSelected((current) => (checked ? [...current, id] : current.filter((item) => item !== id)));
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground tabular-nums">
          {selected.length} of {rows.length} selected
        </p>
        <Button variant="outline" size="sm" disabled={selected.length === 0}>
          Delete
        </Button>
      </div>
      <Table aria-label="Items">
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                aria-label="Select all"
                checked={all ? true : selected.length > 0 ? "indeterminate" : false}
                onCheckedChange={(checked) =>
                  setSelected(checked === true ? rows.map((row) => row.id) : [])
                }
              />
            </TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id} data-state={selected.includes(row.id) ? "selected" : undefined}>
              <TableCell>
                <Checkbox
                  aria-label={`Select ${row.name}`}
                  checked={selected.includes(row.id)}
                  onCheckedChange={(checked) => toggle(row.id, checked === true)}
                />
              </TableCell>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.role}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
