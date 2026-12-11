import { Badge, Button } from "@robomous/ui-core";

const variants = [
  { variant: "default", label: "Deploy", count: "3" },
  { variant: "secondary", label: "Inbox", count: "24" },
  { variant: "outline", label: "Filters", count: "2" },
  { variant: "ghost", label: "Issues", count: "12" },
  { variant: "destructive", label: "Discard", count: "5" },
  { variant: "link", label: "View queue", count: "128" },
] as const;

const sizes = ["xs", "sm", "default", "lg"] as const;

/**
 * A `count` badge is the last child of the Button it counts. It wears the Button's ink on a wash of
 * itself, so one variant reads in all six, and it steps its height with the Button's size.
 */
export default function Counts() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {variants.map(({ variant, label, count }) => (
          <Button key={variant} variant={variant}>
            {label}
            <Badge variant="count">{count}</Badge>
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {sizes.map((size) => (
          <Button key={size} variant="outline" size={size}>
            Filters
            <Badge variant="count">2</Badge>
          </Button>
        ))}
      </div>
    </div>
  );
}
