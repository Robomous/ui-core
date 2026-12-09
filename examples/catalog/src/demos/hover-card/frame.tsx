import { Button, HoverCard, HoverCardContent, HoverCardTrigger } from "@robomous/ui-core";

const items = ["Item 1", "Item 2", "Item 3"];

/** `side="right"` with `align="start"` keeps the card clear of the list, so the next row stays reachable. */
export default function Frame() {
  return (
    <ul className="flex w-40 flex-col gap-0.5">
      {items.map((item) => (
        <li key={item}>
          <HoverCard>
            <HoverCardTrigger asChild>
              <Button variant="ghost" className="w-full justify-start">
                {item}
              </Button>
            </HoverCardTrigger>
            <HoverCardContent side="right" align="start" className="w-56">
              <span className="font-medium">{item}</span>
            </HoverCardContent>
          </HoverCard>
        </li>
      ))}
    </ul>
  );
}
