import { CodeBlock } from "@robomous/ui-core";

const code = `const items = ["Item 1", "Item 2", "Item 3"];

// Print each item.
for (const item of items) {
  console.log(item);
}`;

/** A filename header with a copy button and line numbers: the block as most pages use it. */
export default function Overview() {
  return <CodeBlock filename="example.ts" language="ts" code={code} className="w-full max-w-xl" />;
}
