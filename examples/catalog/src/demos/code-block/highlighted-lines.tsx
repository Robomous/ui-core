import { CodeBlock } from "@robomous/ui-core";

const code = `const items = ["Item 1", "Item 2", "Item 3"];

for (const item of items) {
  console.log(item);
}`;

/** `highlightLines` points at the lines the prose is talking about, and only those. */
export default function HighlightedLines() {
  return (
    <CodeBlock
      filename="example.ts"
      language="ts"
      code={code}
      highlightLines={[3, 4]}
      className="w-full max-w-xl"
    />
  );
}
