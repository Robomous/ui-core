import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@robomous/ui-core";

const sides = ["top", "right", "bottom", "left"] as const;

/** `side` picks which edge the content opens from; the arrow and slide-in direction follow. */
export default function Side() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center gap-2">
        {sides.map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger asChild>
              <Button variant="outline" className="capitalize">
                {side}
              </Button>
            </TooltipTrigger>
            <TooltipContent side={side}>Opens on the {side}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
