import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

/** Any focusable control can open a card, including a link inside a sentence. */
export default function Status() {
  return (
    <p className="text-sm">
      Read the{" "}
      <HoverCard>
        <HoverCardTrigger asChild>
          <Button variant="link" className="h-auto p-0 text-sm">
            release notes
          </Button>
        </HoverCardTrigger>
        <HoverCardContent>
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">Release notes</span>
            <span className="text-muted-foreground">What changed in the latest version.</span>
          </div>
        </HoverCardContent>
      </HoverCard>{" "}
      before you update.
    </p>
  );
}
