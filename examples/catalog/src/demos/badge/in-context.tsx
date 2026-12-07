import { Badge } from "@robomous/ui-core";

const members = [
  { name: "Alex Morgan", status: "Active", variant: "success" },
  { name: "Sam Rivera", status: "Invited", variant: "info" },
  { name: "Jordan Lee", status: "Suspended", variant: "destructive" },
  { name: "Casey Kim", status: "Inactive", variant: "quiet" },
] as const;

/** A status badge in its own column, so the states scan down the list. */
export default function InContext() {
  return (
    <ul className="flex w-full max-w-sm flex-col gap-2 text-sm">
      {members.map(({ name, status, variant }) => (
        <li key={name} className="grid grid-cols-[1fr_6rem] items-center gap-3">
          <span className="truncate font-medium">{name}</span>
          <Badge variant={variant} className="justify-self-start">
            {status}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
