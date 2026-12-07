import { Badge } from "@robomous/ui-core";

/** `asChild` hands the classes to an anchor: it stays a link, and the badge gains hover and focus styles. */
export default function AsLink() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge asChild variant="secondary">
        <a href="#option-1">Option 1</a>
      </Badge>
      <Badge asChild variant="secondary">
        <a href="#option-2">Option 2</a>
      </Badge>
      <Badge asChild variant="outline">
        <a href="#all">View all</a>
      </Badge>
    </div>
  );
}
