import { Badge } from "@robomous/ui-core";

/** A status badge for state, a quiet one for metadata that doesn't ask for attention. */
export default function Overview() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success">Active</Badge>
      <Badge variant="quiet">Draft</Badge>
      <Badge variant="outline">v1.2</Badge>
    </div>
  );
}
