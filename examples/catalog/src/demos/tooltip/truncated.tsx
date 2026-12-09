import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@robomous/ui-core";

const text = "A long value that does not fit on one line and is cut off with an ellipsis";

/** For text that is cut off, a slower `delayDuration` keeps the full value from flashing as the pointer passes. */
export default function Truncated() {
  return (
    <TooltipProvider delayDuration={500}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span tabIndex={0} className="block w-48 truncate outline-none focus-visible:focus-ring">
            {text}
          </span>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">{text}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
