import { Badge, Card, CardAction, CardDescription, CardHeader, CardTitle } from "@robomous/ui-core";

/** A card with only a header: the label above, the figure below and an optional `CardAction`. */
export default function StatTile() {
  return (
    <Card size="sm" className="w-full max-w-48">
      <CardHeader>
        <CardDescription>Label</CardDescription>
        <CardTitle className="text-2xl tabular-nums">1,248</CardTitle>
        <CardAction>
          <Badge variant="success">+12%</Badge>
        </CardAction>
      </CardHeader>
    </Card>
  );
}
