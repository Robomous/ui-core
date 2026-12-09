import {
  Badge,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableFrame,
  TableFrameHeader,
  TableFrameTitle,
  TableHead,
  TableHeader,
  TableRow,
} from "@robomous/ui-core";
import { CalendarCheckIcon, MailIcon, TagIcon, UserIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const people = [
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
] as const;

/** `TableFrame` seats the table on a muted tray under its title; header icons, a tinted `Badge` and a muted last column. */
export default function Overview() {
  const [selected, setSelected] = useState<string[]>([]);
  const all = selected.length === people.length;

  return (
    <TableFrame className="max-w-3xl">
      <TableFrameHeader>
        <TableFrameTitle>Members</TableFrameTitle>
        <span>{selected.length} selected</span>
      </TableFrameHeader>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                aria-label="Select all"
                className="rounded-full"
                checked={all ? true : selected.length > 0 ? "indeterminate" : false}
                onCheckedChange={(checked) =>
                  setSelected(checked === true ? people.map((person) => person.id) : [])
                }
              />
            </TableHead>
            <TableHead>
              <UserIcon />
              Name
            </TableHead>
            <TableHead>
              <TagIcon />
              Status
            </TableHead>
            <TableHead>
              <MailIcon />
              Email
            </TableHead>
            <TableHead>
              <CalendarCheckIcon />
              Last seen
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {people.map((person) => {
            const checked = selected.includes(person.id);
            return (
              <TableRow key={person.id} data-state={checked ? "selected" : undefined}>
                <TableCell>
                  <Checkbox
                    aria-label={`Select ${person.name}`}
                    className="rounded-full"
                    checked={checked}
                    onCheckedChange={(value) =>
                      setSelected((current) =>
                        value === true
                          ? [...current, person.id]
                          : current.filter((id) => id !== person.id),
                      )
                    }
                  />
                </TableCell>
                <TableCell>{person.name}</TableCell>
                <TableCell>
                  <Badge variant={person.state}>{person.label}</Badge>
                </TableCell>
                <TableCell>{person.email}</TableCell>
                <TableCell className="text-muted-foreground">Today, 10:30 AM</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableFrame>
  );
}
