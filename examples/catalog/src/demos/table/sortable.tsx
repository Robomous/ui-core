import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@robomous/ui-core";
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

type Key = "name" | "score";

const items = [
  { name: "Item 1", score: 72 },
  { name: "Item 2", score: 94 },
  { name: "Item 3", score: 61 },
  { name: "Item 4", score: 85 },
];

/** The table doesn't sort for you: the header holds a button, and `aria-sort` on the `th` tells assistive technology which column is ordered. */
export default function Sortable() {
  const [sort, setSort] = useState<{ key: Key; dir: "asc" | "desc" }>({
    key: "score",
    dir: "desc",
  });

  const rows = [...items].sort((a, b) => {
    const result = sort.key === "name" ? a.name.localeCompare(b.name) : a.score - b.score;
    return sort.dir === "asc" ? result : -result;
  });

  function toggle(key: Key) {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );
  }

  function header(key: Key, label: string, align?: string) {
    const active = sort.key === key;
    const Icon = !active ? ChevronsUpDownIcon : sort.dir === "asc" ? ArrowUpIcon : ArrowDownIcon;
    return (
      <TableHead
        className={align}
        aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
      >
        <button
          type="button"
          onClick={() => toggle(key)}
          className="inline-flex items-center gap-1.5 rounded-sm outline-none hover:text-foreground focus-visible:focus-ring"
        >
          {label}
          <Icon />
        </button>
      </TableHead>
    );
  }

  return (
    <div className="w-full max-w-md">
      <Table aria-label="Items">
        <TableHeader>
          <TableRow>
            {header("name", "Name")}
            {header("score", "Score", "text-right")}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.name}>
              <TableCell>{row.name}</TableCell>
              <TableCell className="text-right tabular-nums">{row.score}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
