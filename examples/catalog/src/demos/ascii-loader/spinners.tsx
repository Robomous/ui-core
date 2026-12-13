import { AsciiLoader } from "@robomous/ui-core";

const variants = ["braille", "line", "arc", "blocks", "dots"] as const;

/** The five frame spinners, for work of unknown length. Each steps on the same 80 ms clock. */
export default function Spinners() {
  return (
    <dl className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 text-xs">
      {variants.map((variant) => (
        <div key={variant} className="contents">
          <dt className="font-mono text-muted-foreground">{variant}</dt>
          <dd className="min-w-0">
            <AsciiLoader variant={variant}>Loading flows</AsciiLoader>
          </dd>
        </div>
      ))}
    </dl>
  );
}
