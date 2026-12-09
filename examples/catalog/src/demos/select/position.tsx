import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

const OPTIONS = ["Option 1", "Option 2", "Option 3"];

/** `item-aligned` (the default) lays the list over the trigger; `popper` opens it below. */
export default function Position() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-4">
      <div className="flex flex-col gap-2">
        <code className="text-muted-foreground">item-aligned</code>
        <Select defaultValue="Option 2">
          <SelectTrigger className="w-full" aria-label="Item-aligned">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <code className="text-muted-foreground">popper</code>
        <Select defaultValue="Option 2">
          <SelectTrigger className="w-full" aria-label="Popper">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            {OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
