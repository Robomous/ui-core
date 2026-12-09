import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

const aligns = ["start", "center", "end"] as const;

/** `align` lines the card up with the start, center or end edge of its trigger. */
export default function Run() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {aligns.map((align) => (
        <HoverCard key={align}>
          <HoverCardTrigger asChild>
            <Button variant="outline" className="capitalize">
              {align}
            </Button>
          </HoverCardTrigger>
          <HoverCardContent align={align} className="w-56">
            Aligned to the {align} of the trigger.
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  );
}
