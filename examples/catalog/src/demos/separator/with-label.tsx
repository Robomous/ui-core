import { Separator } from "@robomous/ui-core";

/** A label between two rules: the Separators flex to fill, the text keeps its own width. */
export default function WithLabel() {
  return (
    <div className="flex w-full max-w-xs items-center gap-3">
      <Separator className="flex-1" />
      <span className="text-muted-foreground">or</span>
      <Separator className="flex-1" />
    </div>
  );
}
