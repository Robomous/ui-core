import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

/** Defaults are `openDelay` 700 and `closeDelay` 300; a dense row wants them shorter. */
export default function Timing() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <HoverCard>
        <HoverCardTrigger asChild>
          <Button variant="outline">Default delay</Button>
        </HoverCardTrigger>
        <HoverCardContent>Opens after 700 ms and closes after 300 ms.</HoverCardContent>
      </HoverCard>
      <HoverCard openDelay={100} closeDelay={100}>
        <HoverCardTrigger asChild>
          <Button variant="outline">Short delay</Button>
        </HoverCardTrigger>
        <HoverCardContent>Opens and closes after 100 ms.</HoverCardContent>
      </HoverCard>
    </div>
  );
}
