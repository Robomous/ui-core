import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@robomous/ui-core";

const aligns = ["start", "center", "end"] as const;

/** `align` lines the content up with the start, center or end edge of the trigger. */
export default function Align() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {aligns.map((align) => (
        <Popover key={align}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="capitalize">
              {align}
            </Button>
          </PopoverTrigger>
          <PopoverContent align={align}>
            <PopoverHeader>
              <PopoverTitle>Align {align}</PopoverTitle>
              <PopoverDescription>Lined up with the {align} of the trigger.</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}
