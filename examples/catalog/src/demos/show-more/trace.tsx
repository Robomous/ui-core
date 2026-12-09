import { ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

const output = `Error: something went wrong
  at run (index.ts:12:5)
  at main (index.ts:30:3)
  at start (index.ts:41:1)
  at Object.<anonymous> (index.ts:48:1)
  at Module._compile (node:internal:1256:14)`;

/** Monospace content clips the same way; labels can name what is hidden instead of saying "more". */
export default function Trace() {
  return (
    <ShowMore className="w-full max-w-md">
      <ShowMoreContent collapsedHeight="4.5rem">
        <pre className="font-mono text-[0.6875rem] leading-relaxed whitespace-pre-wrap text-muted-foreground">
          {output}
        </pre>
      </ShowMoreContent>
      <ShowMoreTrigger moreLabel="Show full output" lessLabel="Hide output" />
    </ShowMore>
  );
}
