import { Avatar, AvatarBadge, AvatarFallback } from "@robomous/ui-core";

const statuses = [
  { initials: "AM", label: "Online", color: "bg-success" },
  { initials: "SR", label: "Busy", color: "bg-warning" },
  { initials: "JL", label: "Offline", color: "bg-muted-foreground" },
];

/** `AvatarBadge` sits over the corner and scales with the avatar's size; its colour says the status, and the text says it again. */
export default function Badge() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {statuses.map(({ initials, label, color }) => (
        <div key={label} className="flex items-center gap-2">
          <Avatar>
            <AvatarFallback>{initials}</AvatarFallback>
            <AvatarBadge className={color} />
          </Avatar>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
