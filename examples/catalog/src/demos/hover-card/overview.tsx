import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

/** The trigger is a real, focusable control; hovering or focusing it opens the card after a short delay. */
export default function Overview() {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Button variant="link">Alex Morgan</Button>
      </HoverCardTrigger>
      <HoverCardContent>
        <div className="flex flex-col gap-0.5">
          <span className="font-medium">Alex Morgan</span>
          <span className="text-muted-foreground">Admin</span>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
