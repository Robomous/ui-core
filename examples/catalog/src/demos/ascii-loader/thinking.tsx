import { AsciiLoader } from "@robomous/ui-core";

/** An assistant that is thinking: a glyph wave in the reply's place, muted like the text around it. */
export default function Thinking() {
  return (
    <div className="flex w-full max-w-sm min-w-0 flex-col gap-1 rounded-lg border p-3 text-xs">
      <span className="text-muted-foreground">Assistant · warehouse-north</span>
      <p>Why did AGV-03 stop in aisle 4?</p>
      <p className="flex min-w-0 text-muted-foreground">
        <AsciiLoader variant="wave">Thinking</AsciiLoader>
      </p>
    </div>
  );
}
