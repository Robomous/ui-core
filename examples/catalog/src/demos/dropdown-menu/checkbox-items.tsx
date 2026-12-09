import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@robomous/ui-core";
import { Columns3Icon } from "@robomous/ui-core/icons";
import { useState } from "react";

const LABELS = { name: "Name", status: "Status", role: "Role", email: "Email" };

type Column = keyof typeof LABELS;

const COLUMNS = Object.keys(LABELS) as Column[];

/** `onSelect` with `preventDefault` keeps the menu open, and "All columns" wears a dash when only some are on. */
export default function CheckboxItems() {
  const [columns, setColumns] = useState<Record<Column, boolean>>({
    name: true,
    status: true,
    role: false,
    email: false,
  });
  const all = COLUMNS.every((column) => columns[column]);
  const some = COLUMNS.some((column) => columns[column]);
  const keepOpen = (event: Event) => event.preventDefault();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <Columns3Icon data-icon="inline-start" />
          Columns
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52" align="start">
        <DropdownMenuLabel>Columns</DropdownMenuLabel>
        <DropdownMenuCheckboxItem
          checked={all ? true : some ? "indeterminate" : false}
          onCheckedChange={(checked) =>
            setColumns({
              name: checked === true,
              status: checked === true,
              role: checked === true,
              email: checked === true,
            })
          }
          onSelect={keepOpen}
        >
          All columns
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        {COLUMNS.map((column) => (
          <DropdownMenuCheckboxItem
            key={column}
            checked={columns[column]}
            onCheckedChange={(checked) =>
              setColumns((current) => ({ ...current, [column]: checked }))
            }
            onSelect={keepOpen}
          >
            {LABELS[column]}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
