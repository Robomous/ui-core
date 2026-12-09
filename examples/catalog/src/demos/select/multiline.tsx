import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@robomous/ui-core";

const LONG = "A long option label that does not fit on one line inside a narrow trigger";

/** `multiline` lets a long value wrap instead of clamping to one line. */
export default function Multiline() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <div className="flex flex-col gap-2">
        <span className="text-muted-foreground">Default</span>
        <Select defaultValue="long">
          <SelectTrigger className="w-full" aria-label="Clamped">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="long">{LONG}</SelectItem>
            <SelectItem value="short">Short option</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <code className="text-muted-foreground">multiline</code>
        <Select defaultValue="long">
          <SelectTrigger multiline className="w-full" aria-label="Multiline">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="long">{LONG}</SelectItem>
            <SelectItem value="short">Short option</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
